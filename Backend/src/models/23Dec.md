bcrypt vs SHA-256
bcrypt	SHA-256
Main use	Password hashing	General-purpose hashing
Speed	Intentionally slow	Very fast
Salt	Built-in	Not built-in
Best for	Human passwords	High-entropy tokens
Why bcrypt for passwords?
Imagine a user chooses:

password123

This is predictable. Attackers can try millions of common passwords.

bcrypt is intentionally slow, making each guessing attempt expensive.
Why SHA-256 for refresh tokens?
Your refresh token is a JWT generated using a secret key. It has high entropy and is extremely difficult to guess.

For example:
const refreshTokenHash = crypto
  .createHash("sha256")
  .update(refreshToken)
  .digest("hex");


We don't need an intentionally slow algorithm because the token is already unpredictable.

SHA-256 is:
- Fast.
- Deterministic.
- One-way for practical purposes.
- Suitable for checking whether a presented token matches the stored hash.
Remember this rule
- Passwords → bcrypt
- Random, high-entropy tokens → SHA-256