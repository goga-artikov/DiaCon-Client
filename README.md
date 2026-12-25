# DiaCon Client

Diabet bilan yashaydiganlar uchun qand kundaligi, shifokor nazorati va klinikalar qidiruvi.
Backend: [goga-artikov/DiaCon](https://github.com/goga-artikov/DiaCon) (NestJS, GraphQL, MongoDB).

## Imkoniyatlar

- **Bemor:** kunlik grafik, qand kiritish, 7–90 kunlik tarix, shifokor tanlash
- **Shifokor:** e'tibor kerak bo'lgan bemorlar ro'yxat boshida, bemor kundaligi, shaxsiy chegara belgilash
- **Mehmon:** klinikalarni hudud, tur va narx bo'yicha qidirish

## Texnologiyalar

Next.js (Pages Router), TypeScript, Tailwind CSS, Apollo Client

## Ishga tushirish

Backend `http://localhost:3007` da ishlab turishi kerak. Boshqa manzil bo'lsa, `.env.example` ni `.env.local` ga ko'chirib, o'zgartiring.

```bash
npm install
npm run dev
```

Sayt: http://localhost:3000

## Papkalar

| Papka                      | Vazifasi                                |
| -------------------------- | --------------------------------------- |
| `pages`                    | Sahifalar                               |
| `apollo`                   | Apollo sozlamasi, query va mutation'lar |
| `libs/components`          | Qayta ishlatiladigan qismlar            |
| `libs/types`, `libs/enums` | Backend bilan bir xil tiplar            |

DiaCon o'quv loyihasi, tibbiy maslahat bermaydi.
