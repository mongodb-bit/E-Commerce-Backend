import express, { Router } from 'express';

import authRoutes from './authroutes.js'
import  productRoutes from './productroutes.js'
import  orderRoutes from    './orderroutes.js'
import  paymentRoutes  from './paymentroutes.js'
const router = express.Router();



router.use('/auth', authRoutes);
router.use('/products',productRoutes);
router.use('/orders',orderRoutes);
router.use('/payments',paymentRoutes)

export default router;
