import mongoose from 'mongoose';

const connectDb = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('Missing MONGO_URI. Add it to backend/.env (Mongo connection string).');
  }

  try {
    await mongoose.connect(uri);
    // eslint-disable-next-line no-console
    console.log('Connected to MongoDB');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error', err);
    process.exit(1);
  }
};

export default connectDb;

