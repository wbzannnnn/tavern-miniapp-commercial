# API Outline

## Auth

- POST /api/auth/wechat-login
- POST /api/auth/admin-login

## Products

- GET /api/products
- GET /api/products/:id
- POST /api/admin/products
- PUT /api/admin/products/:id

## Orders

- POST /api/orders
- GET /api/orders
- GET /api/orders/:id
- POST /api/admin/orders/:id/accept
- POST /api/admin/orders/:id/complete

## Payments

- POST /api/payments/wechat/prepay
- POST /api/payments/wechat/notify
- POST /api/payments/refund

## Reservations

- POST /api/reservations
- GET /api/reservations
- POST /api/admin/reservations/:id/confirm
- POST /api/admin/reservations/:id/check-in
