# KarpeinMC website

This is a static bilingual storefront. It includes the supplied KarpeinMC artwork as the header logo and as a softly animated winter GIF with pointer tilt in the hero. It also includes the VIP, Donater, and Legend catalog, product search/filtering, and an interactive cart. Add later products to `products.json`.

## Preview locally

From this folder, run:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`. The catalog is loaded from JSON, so it needs to be served over HTTP rather than opened as a `file:` URL.

## Configure links

Edit `config.json` to add Java/Bedrock addresses and ports and the Discord invite. Set `WEBSITE_URL` in the bot environment to the public HTTPS address, then restart the bot so `/store` points to the site.

Checkout is intentionally not connected yet. Use a hosted payment provider that supports PayPal and your chosen crypto flow. Add the provider's public checkout link or integration after the account and fulfillment setup is ready. Never put private API keys or wallet seed phrases in this folder.
