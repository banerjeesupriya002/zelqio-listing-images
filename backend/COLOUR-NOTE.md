# Colour choice - how orders carry the colour

The website now sends the chosen colour three ways:
1. `items[i].colour` (new field, ignored by older script versions)
2. `customer.colour` (same)
3. Appended to the address line as `[COLOUR: Navy Blue]` - this works with the CURRENT deployed script, no redeploy needed. It shows in the Orders sheet (Address column) and in the confirmation email.

Optional later improvement in Code.gs createOrder: read `b.items[i].colour`, keep only letters/spaces (max 30 chars), and write it into the Product column as `name [Colour]`.
