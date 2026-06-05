const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const qrcode = require('qrcode');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb+srv://hudahasan:huddaah@cluster0.ivinrup.mongodb.net/clubsync?retryWrites=true&w=majority&appName=Cluster0')
  .then(() => console.log('Database connected'))
  .catch(() => console.log('Database error'));

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: 'member' },
  points: { type: Number, default: 0 }
});
const User = mongoose.model('User', UserSchema);

const JoinRequestSchema = new mongoose.Schema({
  name: String,
  email: String,
  reason: String,
  status: { type: String, default: 'pending' }
});
const JoinRequest = mongoose.model('JoinRequest', JoinRequestSchema);

const EventSchema = new mongoose.Schema({
  name: String,
  date: String,
  venue: String,
  description: String,
  qrCode: String,
  createdBy: String
});
const Event = mongoose.model('Event', EventSchema);

const RegistrationSchema = new mongoose.Schema({
  eventId: String,
  userId: String,
  checkedIn: { type: Boolean, default: false }
});
const Registration = mongoose.model('Registration', RegistrationSchema);

const TaskSchema = new mongoose.Schema({
  title: String,
  description: String,
  assignedTo: String,
  assignedToEmail: String,
  deadline: String,
  status: { type: String, default: 'pending' }
});
const Task = mongoose.model('Task', TaskSchema);

const AnnouncementSchema = new mongoose.Schema({
  title: String,
  message: String,
  createdAt: { type: Date, default: Date.now }
});
const Announcement = mongoose.model('Announcement', AnnouncementSchema);

const FeedbackSchema = new mongoose.Schema({
  eventId: String,
  userId: String,
  userName: String,
  rating: Number,
  comment: String
});
const Feedback = mongoose.model('Feedback', FeedbackSchema);

function verifyToken(req, res, next) {
  const token = req.headers['x-auth-token'];
  if (!token) return res.status(401).json({ msg: 'No token' });
  try {
    const decoded = jwt.verify(token, 'secretkey123');
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ msg: 'Invalid token' });
  }
}

async function checkLeader(req, res, next) {
  const user = await User.findById(req.user.userId);
  if (user.role === 'admin' || user.role === 'president') {
    next();
  } else {
    res.status(403).json({ msg: 'Not authorized' });
  }
}

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed });
    await user.save();
    res.json({ msg: 'User created' });
  } catch(err) {
    res.status(500).json({ msg: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: 'Wrong password' });
    const token = jwt.sign({ userId: user._id, role: user.role }, 'secretkey123');
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, points: user.points } });
  } catch(err) {
    res.status(500).json({ msg: err.message });
  }
});

app.get('/api/me', verifyToken, async (req, res) => {
  const user = await User.findById(req.user.userId).select('-password');
  res.json(user);
});

app.post('/api/join-request', async (req, res) => {
  const { name, email, reason } = req.body;
  const request = new JoinRequest({ name, email, reason });
  await request.save();
  res.json({ msg: 'Request submitted' });
});

app.get('/api/join-requests', verifyToken, checkLeader, async (req, res) => {
  const requests = await JoinRequest.find();
  res.json(requests);
});

app.put('/api/join-request/:id', verifyToken, checkLeader, async (req, res) => {
  const { status } = req.body;
  const request = await JoinRequest.findById(req.params.id);
  if (status === 'approved') {
    const newMember = new User({
      name: request.name,
      email: request.email,
      password: '123456',
      role: 'member'
    });
    await newMember.save();
  }
  request.status = status;
  await request.save();
  res.json({ msg: 'Request ' + status });
});

app.get('/api/members', verifyToken, async (req, res) => {
  const members = await User.find().select('-password');
  res.json(members);
});

app.delete('/api/members/:id', verifyToken, checkLeader, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ msg: 'Member removed' });
});

app.post('/api/events', verifyToken, checkLeader, async (req, res) => {
  const { name, date, venue, description } = req.body;
  const qrImage = await qrcode.toDataURL(name + date);
  const event = new Event({ name, date, venue, description, qrCode: qrImage, createdBy: req.user.userId });
  await event.save();
  res.json({ event, qrCode: qrImage });
});

app.get('/api/events', verifyToken, async (req, res) => {
  const events = await Event.find();
  res.json(events);
});

app.delete('/api/events/:id', verifyToken, checkLeader, async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ msg: 'Event deleted' });
});

app.post('/api/register-event', verifyToken, async (req, res) => {
  const { eventId } = req.body;
  const already = await Registration.findOne({ eventId, userId: req.user.userId });
  if (already) return res.status(400).json({ msg: 'Already registered' });
  const reg = new Registration({ eventId, userId: req.user.userId });
  await reg.save();
  res.json({ msg: 'Registered' });
});

app.post('/api/checkin', verifyToken, async (req, res) => {
  const { eventId } = req.body;
  const reg = await Registration.findOne({ eventId, userId: req.user.userId });
  if (!reg) return res.status(400).json({ msg: 'Not registered' });
  if (reg.checkedIn) return res.status(400).json({ msg: 'Already checked in' });
  reg.checkedIn = true;
  await reg.save();
  await User.findByIdAndUpdate(req.user.userId, { $inc: { points: 10 } });
  res.json({ msg: 'Checked in. +10 points' });
});

app.get('/api/attendees/:eventId', verifyToken, async (req, res) => {
  const regs = await Registration.find({ eventId: req.params.eventId, checkedIn: true });
  const userIds = regs.map(r => r.userId);
  const users = await User.find({ _id: { $in: userIds } }).select('name email');
  res.json(users);
});

app.post('/api/tasks', verifyToken, checkLeader, async (req, res) => {
  const { title, description, assignedToEmail, deadline } = req.body;
  const user = await User.findOne({ email: assignedToEmail });
  if (!user) return res.status(404).json({ msg: 'User not found' });
  const task = new Task({ title, description, assignedTo: user._id, assignedToEmail, deadline });
  await task.save();
  res.json({ msg: 'Task assigned' });
});

app.get('/api/tasks', verifyToken, async (req, res) => {
  const tasks = await Task.find({ assignedTo: req.user.userId });
  res.json(tasks);
});

app.put('/api/tasks/:id', verifyToken, async (req, res) => {
  const { status } = req.body;
  await Task.findByIdAndUpdate(req.params.id, { status });
  res.json({ msg: 'Task updated' });
});

app.get('/api/leaderboard', verifyToken, async (req, res) => {
  const topUsers = await User.find({ role: 'member' }).sort({ points: -1 }).limit(10).select('name points');
  res.json(topUsers);
});

app.post('/api/announcements', verifyToken, checkLeader, async (req, res) => {
  const { title, message } = req.body;
  const announce = new Announcement({ title, message });
  await announce.save();
  res.json({ msg: 'Announcement posted' });
});

app.get('/api/announcements', verifyToken, async (req, res) => {
  const announcements = await Announcement.find().sort({ createdAt: -1 });
  res.json(announcements);
});

app.post('/api/feedback', verifyToken, async (req, res) => {
  const { eventId, rating, comment } = req.body;
  const user = await User.findById(req.user.userId);
  const fb = new Feedback({ eventId, userId: req.user.userId, userName: user.name, rating, comment });
  await fb.save();
  res.json({ msg: 'Feedback submitted' });
});

app.get('/api/feedback/:eventId', verifyToken, async (req, res) => {
  const feedbacks = await Feedback.find({ eventId: req.params.eventId });
  res.json(feedbacks);
});

app.get('/api/stats', verifyToken, async (req, res) => {
  const memberCount = await User.countDocuments({ role: 'member' });
  const eventCount = await Event.countDocuments();
  const taskCount = await Task.countDocuments();
  const avgResult = await Feedback.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]);
  const avgRating = avgResult.length > 0 ? avgResult[0].avg : 0;
  res.json({ totalMembers: memberCount, totalEvents: eventCount, totalTasks: taskCount, avgRating });
});

const PORT = 5000;
app.listen(PORT, () => console.log('Server on port ' + PORT));