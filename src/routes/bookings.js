import { Router } from 'express';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import { protect, allow } from '../middleware/auth.js';
import { asyncHandler, notify, trackingCode } from '../utils.js';

const r = Router();
const statuses = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];
const transitions = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: []
};

// Customer creates a booking request. It remains in the marketplace queue until a provider accepts it.
r.post('/', protect, allow('Customer'), asyncHandler(async (req, res) => {
  const { serviceId, address, area, scheduledAt, notes } = req.body;
  if (!serviceId || !address?.trim()) return res.status(400).json({ message: 'Please select a service and enter the service address.' });
  const service = await Service.findById(serviceId);
  if (!service || !service.active) return res.status(404).json({ message: 'Service unavailable' });
  const booking = await Booking.create({
    trackingNumber: trackingCode(), customer: req.user._id, service: service._id,
    serviceName: service.name, amount: service.price, address: address.trim(), area,
    scheduledAt: scheduledAt || undefined, notes,
    status: 'Requested',
    statusHistory: [{ status: 'Requested', by: req.user._id, note: 'Booking request submitted' }]
  });
  await notify(req.user._id, 'Booking request submitted', `${service.name} request ${booking.trackingNumber} is now waiting for a provider.`, booking._id);
  res.status(201).json(booking);
}));

// Verified providers can see the unassigned marketplace queue here.
r.get('/available', protect, allow('Provider'), asyncHandler(async (req, res) => {
  if (req.user.providerStatus !== 'Verified') return res.json([]);
  const bookings = await Booking.find({ provider: null, status: 'Requested' })
    .populate('customer', 'name phone city')
    .sort({ createdAt: 1 });
  res.json(bookings);
}));

// Customer: own bookings | Provider: assigned bookings | Admin: all bookings.
r.get('/mine', protect, asyncHandler(async (req, res) => {
  const query = req.user.role === 'Admin' ? {} : req.user.role === 'Provider'
    ? { provider: req.user._id } : { customer: req.user._id };
  const bookings = await Booking.find(query)
    .populate('customer', 'name phone')
    .populate('provider', 'name')
    .sort({ createdAt: -1 });
  res.json(bookings);
}));

r.get('/track/:code', asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ trackingNumber: req.params.code })
    .select('trackingNumber serviceName status statusHistory createdAt');
  if (!booking) return res.status(404).json({ message: 'Tracking number not found' });
  res.json(booking);
}));

// Accept and assign a request atomically so two providers cannot claim the same booking.
r.patch('/:id/status', protect, asyncHandler(async (req, res) => {
  const next = req.body.status;
  if (!statuses.includes(next)) return res.status(400).json({ message: 'Invalid status' });
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  const isAdmin = req.user.role === 'Admin';
  const isCustomer = req.user.role === 'Customer' && booking.customer.toString() === req.user._id.toString();
  const isAssignedProvider = req.user.role === 'Provider' && booking.provider?.toString() === req.user._id.toString();
  const canClaim = req.user.role === 'Provider' && req.user.providerStatus === 'Verified' &&
    !booking.provider && booking.status === 'Requested' && next === 'Accepted';

  if (canClaim) {
    const claimed = await Booking.findOneAndUpdate(
      { _id: booking._id, provider: null, status: 'Requested' },
      { $set: { provider: req.user._id, status: 'Accepted' },
        $push: { statusHistory: { status: 'Accepted', by: req.user._id, note: 'Accepted by service provider', at: new Date() } } },
      { new: true }
    ).populate('customer', 'name phone').populate('provider', 'name');
    if (!claimed) return res.status(409).json({ message: 'This request has already been accepted by another provider. Refresh the page.' });
    await notify(claimed.customer._id, 'Provider accepted your booking', `${claimed.serviceName} request ${claimed.trackingNumber} has been accepted.`, claimed._id);
    return res.json(claimed);
  }

  if (!isAdmin && !isCustomer && !isAssignedProvider) return res.status(403).json({ message: 'You do not have access to this booking.' });
  if (isCustomer && next !== 'Cancelled') return res.status(403).json({ message: 'Customers may only cancel their own bookings.' });
  if (req.user.role === 'Provider' && req.user.providerStatus !== 'Verified') return res.status(403).json({ message: 'Provider verification is required.' });
  if (req.user.role === 'Provider' && !isAssignedProvider) return res.status(403).json({ message: 'Accept this request before updating it.' });
  if (!transitions[booking.status].includes(next)) return res.status(400).json({ message: `Cannot change ${booking.status} to ${next}` });
  if (['Accepted', 'On the way', 'In Progress', 'Completed'].includes(next) && !isAdmin && req.user.role !== 'Provider') {
    return res.status(403).json({ message: 'Provider or admin action required.' });
  }

  booking.status = next;
  booking.statusHistory.push({ status: next, by: req.user._id, note: req.body.note || '' });
  await booking.save();
  await notify(booking.customer, 'Booking update', `${booking.trackingNumber} is now ${next}.`, booking._id);
  const result = await Booking.findById(booking._id).populate('customer', 'name phone').populate('provider', 'name');
  res.json(result);
}));

r.post('/:id/pay', protect, allow('Customer'), asyncHandler(async (req, res) => {
  const key = req.headers['idempotency-key'] || req.body.idempotencyKey;
  if (!key) return res.status(400).json({ message: 'Idempotency-Key is required' });
  const prior = await Payment.findOne({ idempotencyKey: key });
  if (prior) return res.json({ message: 'Payment already processed', payment: prior });
  const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.paymentStatus === 'Paid') return res.status(409).json({ message: 'Booking is already paid' });
  const user = await User.findById(req.user._id);
  if (user.walletBalance < booking.amount) return res.status(400).json({ message: 'Insufficient wallet balance' });
  user.walletBalance -= booking.amount;
  booking.paymentStatus = 'Paid'; booking.paymentKey = key;
  await user.save(); await booking.save();
  const payment = await Payment.create({ user: user._id, booking: booking._id, type: 'BookingPayment', amount: booking.amount, idempotencyKey: key });
  res.json({ message: 'Payment successful', payment, balance: user.walletBalance });
}));

export default r;
