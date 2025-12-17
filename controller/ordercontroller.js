import pool from "../db/pool.js"



export const createOrder = async (req, res) => {

     const user_id =req.body.user.userId;
     console.log({user_id});
  const { items } = req.body;

  try {
    let total = 0;

    // 1. Calculate total
    for (const item of items) {
      const product = await pool.query(
        "SELECT price FROM products WHERE product_id = $1",
        [item.product_id]
      );
      console.log(product)
      total += product.rows[0].price * item.quantity;
    }

    // 2. Insert order
    const order = await pool.query(
      "INSERT INTO orders (user_id, total_amount, status) VALUES ($1, $2, $3) RETURNING order_id",
      [user_id, total, "pending"]
    );

    const orderId = order.rows[0].order_id;

    // 3. Insert order items
    for (const item of items) {
      await pool.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, (SELECT price FROM products WHERE product_id = $2))",
        [orderId, item.product_id, item.quantity]
      );
    }

    res.status(201).json({
      message: "Order created successfully",
      order_id: orderId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
};


export const getAllOrders = async (req, res) => {
  try {
    const user_id =req.body.user.userId;   // extracted from JWT middleware

    const orders = await pool.query(
      `
      SELECT 
        o.order_id,
        o.user_id,
        o.total_amount,
        o.status,
        o.created_at,
        json_agg(
          json_build_object(
            'order_item_id', oi.order_item_id,
            'product_id', oi.product_id,
            'quantity', oi.quantity,
            'price', oi.price
          )
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON o.order_id = oi.order_id
      WHERE o.user_id = $1
      GROUP BY o.order_id
      ORDER BY o.order_id DESC;
      `,
      [user_id]
    );

    res.status(200).json({
      message: "User orders fetched successfully",
      orders: orders.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
};



export const deleteOrder = async (req, res) => {
  try {
    const userId = req.body.user.userId;     
    const orderId = req.params.id;      

  
    const checkOrder = await pool.query(
      "SELECT * FROM orders WHERE order_id = $1 AND user_id = $2",
      [orderId, userId]
    );

    if (checkOrder.rowCount === 0) {
      return res.status(404).json({
        message: "Order not found or unauthorized",
      });
    }

  
    await pool.query(
      "DELETE FROM order_items WHERE order_id = $1",
      [orderId]
    );

 
    await pool.query(
      "DELETE FROM orders WHERE order_id = $1",
      [orderId]
    );

    res.status(200).json({
      message: "Order deleted successfully",
      order_id: orderId,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
};


