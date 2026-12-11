import { getDBConnection } from "../db/db.js";

export async function addToCart(req, res) {
  const db = await getDBConnection();

  const productId = parseInt(req.body.productId, 10);

  if (isNaN(productId)) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  const userId = req.session.userId;

  const existing = await db.get(
    "SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?",
    [userId, productId],
  );

  if (existing) {
    await db.run("UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?", [
      existing.id,
    ]);
  } else {
    await db.run(
      "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, 1)",
      [userId, productId],
    );
  }

  res.json({ message: "Added to cart" });
}

export async function getCartCount(req, res) {
  const db = await getDBConnection();

  const result = await db.get(
    `SELECT SUM(quantity) AS totalItems FROM cart_items WHERE user_id = ?`,
    [req.session.userId],
  );

  res.json({ totalItems: result.totalItems || 0 });
}

export async function getAll(req, res) {
  // Don't touch this code!
  if (!req.session.userId) {
    return res.json({ err: "not logged in" });
  }

  const db = await getDBConnection();

  const cartItems = await db.all(
    `
        SELECT
             c.id AS cartItemId,
             c.quantity AS quantity,
             p.title AS title,
             p.artist AS artist,
             p.price AS price
        FROM cart_items AS c
        JOIN products AS p
        ON c.product_id = p.id
        WHERE user_id = ?
        `,
    [req.session.userId],
  );

  res.json({ items: cartItems });
}

export async function deleteItem(req, res) {
  const db = await getDBConnection();

  const itemId = parseFloat(req.params.itemId, 10)

  if (isNaN(itemId)) {
    return res.status(400).json({error: 'INVALID item ID'})
  }


  const item = await db.get(
    `SELECT quantity
    FROM cart_items
    WHERE id = ?
    AND user_id = ?
    `,
    [itemId, req.session.userId]
  )

  if (!item) {
    return res.status(400).json({ error: "Item not found" });
  }

  await db.run(
    `DELETE FROM cart_items
    WHERE id = ? AND user_id = ?`,
    [itemId, req.session.userId],
  );

  res.status(204).send()

  /*
Challenge:
1. When a user clicks the delete button, that item should be deleted from the cart_items table, regardless of quantity.

2. Research Challenge: You need to think about how to end the response! What status code should you use, and what method? (Clue: it’s not the json() method!)

hint.md for help!
*/
}
