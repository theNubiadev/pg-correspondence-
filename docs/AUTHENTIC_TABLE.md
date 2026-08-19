# University `authentic` table (extended)

This is the login arrangement used by the PG Correspondence Register.  
It keeps the **same three columns** the university provided and extends the staff list to cover every PG unit.

---

## Table shape

**Table name:** `authentic`  
**Import file:** `prisma/authentic.csv`

| Column | Type | Meaning |
|--------|------|---------|
| `id` | integer (auto) | Row id |
| `username` | varchar(100) | Login name |
| `pass` | varchar | Password (stored hashed in the database; plain only in the CSV for import) |
| `user_type` | varchar(50) | Unit / role code |

No other auth columns were invented for university login. App tables such as `users`, `sessions`, and `correspondence` support the register; they do not replace this arrangement.

---

## `user_type` codes

| user_type | Meaning | Destination unit |
|-----------|---------|------------------|
| `admin` | System administrator | — |
| `prov` | Provost Office (logs new letters) | — (counter, not a destination) |
| `prov_unit` | Provost unit desk | Provost |
| `dpa` | Deputy Provost Academic | Deputy Provost Academic |
| `dpad` | Deputy Provost Admin | Deputy Provost Admin |
| `rec` | Records | Records |
| `fin` | Finance | Finance |
| `ict` | ICT | ICT |
| `adm` | Admission | Admission |
| `reg` | Registry | Registry |
| `store` | Store | Store |

Aliases accepted on import (same meaning): `provost` → `prov`, `records` → `rec`, `finance` → `fin`, `admission` / `admissions` → `adm`, `registry` → `reg`, `deputy_academic` → `dpa`, `deputy_admin` → `dpad`.

Mapping code: `src/lib/auth/university-types.ts`

---

## Extended staff list (`prisma/authentic.csv`)

| Username | user_type | Unit / role |
|----------|-----------|-------------|
| `admin` | admin | System administrator |
| `provost` | prov | Provost Office (log letters) |
| `staff` | prov | Provost Office (log letters) |
| `provost_unit` | prov_unit | Provost |
| `dpa` | dpa | Deputy Provost Academic |
| `dpad` | dpad | Deputy Provost Admin |
| `ict` | ict | ICT |
| `admission` | adm | Admission |
| `records` | rec | Records |
| `store` | store | Store |
| `finance` | fin | Finance |
| `registry` | reg | Registry |
| `olu` | rec | Records *(from university dump)* |
| `12009` | rec | Records *(from university dump)* |

Default demo passwords in the CSV (change for production):

- Admin: `ChangeMe!2026`
- Provost counter (`provost` / `staff`): `Staff@2026`
- Unit staff: `Dept@2026`
- University originals: `olu` / `record`, `12009` / `12009`

---

## How login uses this table

1. Officer signs in with `username` + password.  
2. System looks up `authentic`.  
3. `user_type` decides role and (for unit staff) which office’s letters they see.  
4. A linked app profile is kept for sessions and the register.

Import / refresh from the CSV:

```bash
npm run db:import-authentic
```

Or from the local MySQL university dump:

```bash
npx tsx --env-file=.env scripts/import-authentic.ts --mysql
```

---

## Destination offices (register routing)

Letters are directed to these active units:

1. Provost  
2. Deputy Provost Academic  
3. Deputy Provost Admin  
4. ICT  
5. Admission  
6. Records  
7. Store  
8. Finance  
9. Registry  

---

## One-line summary for stakeholders

> Staff accounts stay in the university-style `authentic` table (`username`, `pass`, `user_type`). We extended that file so every PG unit has a type and login; the correspondence register uses `user_type` to route and scope letters.
