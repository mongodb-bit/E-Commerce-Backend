import pool from '../db/pool.js';


export const addProduct = async (req, res) => {
  try {
    const { userId } = req.body.user;
    const { name, description,price, img_url, stock } = req.body;

   
    const product = await pool.query({
      text: "SELECT name FROM products WHERE name = $1",
      values: [name],
    });

    if (product.rows.length > 0) {
      return res.status(400).json({ message: "Product already exists" });
    }

   
await pool.query({
  text: `INSERT INTO products 
         (name, description, price, image_url, stock) 
         VALUES ($1, $2, $3, $4, $5)`,
  values: [name, description, price, img_url, stock],
});


    return res.status(200).json({ message: "Product successfully added" });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Database error" });
  }
};


export const getAllProducts =async  (req,res)=>{

   
  try {

   const products = await  pool.query({
      text:"SELECT * FROM products"
   })

   res.status(200).json({
    message : "successfully  returned all the products",
     data: products.rows
   })
    
    
  } catch (error) {
     console.error(error);
    return res.status(500).json({ message: "Database error" });   
  }


}


export const getProduct = async (req, res) => {
  const id = parseInt(req.params.id, 10); // use params

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM products WHERE product_id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};



