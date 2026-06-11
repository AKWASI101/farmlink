import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import multer from 'multer';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

// Allow cross-origin resource policy so local frontend can fetch uploads statically
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json());

// HTTP Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Serve uploads directory statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Configure Multer Storage for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// File Upload endpoint
app.post('/api/v1/upload', upload.single('image'), (req: any, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No file was uploaded.' });
    }
    const fileUrl = `http://localhost:4000/uploads/${req.file.filename}`;
    res.status(200).json({ status: 'success', data: { url: fileUrl } });
  } catch (err: any) {
    res.status(400).json({ status: 'error', message: err.message });
  }
});

import authRoutes from './modules/auth/auth.routes';
import farmRoutes from './modules/farm/farm.routes';
import traceRoutes from './modules/trace/trace.routes';
import orderRoutes from './modules/order/order.routes';
import deliveryRoutes from './modules/delivery/delivery.routes';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/farms', farmRoutes);
app.use('/api/v1/trace', traceRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/delivery', deliveryRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

app.listen(port, () => {
  console.log(`[Backend] Server is running at http://localhost:${port}`);
});
