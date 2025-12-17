import express from 'express';
import authMiddleware from "../middleware/middleware.js"
import { createOrder ,getAllOrders,deleteOrder} from '../controller/ordercontroller.js';
const router = express.Router();



router.post('/createOrder',authMiddleware,createOrder);
router.get('/getallorders',authMiddleware,getAllOrders);
// router.delete('/deleteorder',authMiddleware,deleteOrder);



export default router;