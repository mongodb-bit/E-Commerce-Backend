import express from 'express';
import authMiddleware from "../middleware/middleware.js"
import { addProduct,getAllProducts,getProduct } from '../controller/productcontroller.js';
const router = express.Router();

router.post('/addProduct', authMiddleware,addProduct);
router.get('/getAllProducts',authMiddleware,getAllProducts);
// router.put('/updateProduct',getAllProduct);
router.get("/getProduct/:id", authMiddleware, getProduct);

// router.delete('/deleteProduct',deleteProduct);

export default router;