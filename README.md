# asd-lab3-afetiria

Κρατήσεις αιθουσών μελέτης βιβλιοθήκης. Η σελίδα του Εργαστηρίου 1 με το backend του Εργαστηρίου 2 (Flask και SQLite). Από εδώ ξεκινούν όλες οι ομάδες το Εργαστήριο 3.

Αξιολόγηση Συστημάτων και Διεπαφών, Χαροκόπειο Πανεπιστήμιο. Φοιτητική εργασία, δεν είναι επίσημη υπηρεσία.

## Τι περιέχει

| Αρχείο | Τι κάνει |
|---|---|
| `index.html` | Βρίσκω διαθέσιμη αίθουσα (ημερομηνία, ώρα, άτομα) |
| `kratisi.html` | Κάνω κράτηση και βλέπω επιβεβαίωση με κωδικό |
| `kratiseis.html` | Οι κρατήσεις του συνδεδεμένου χρήστη και φόρμες αλλαγής/ακύρωσης |
| `login.html`, `register.html` | Σύνδεση και δημιουργία λογαριασμού |
| `app.js`, `account.js` | Επικοινωνία των σελίδων με το API |
| `style.css` | Εμφάνιση. Τα χρώματα είναι στην αρχή (`:root`), η κεφαλίδα στην κλάση `.kefalida` |
| `server.py` | Server σε Python (Flask) με βάση SQLite |
| `requirements.txt` | Η βιβλιοθήκη που χρειάζεται ο server (`flask`) |
| `.gitignore` | Κρατά το `bookings.db` (με τα email) έξω από το GitHub |
| `.devcontainer/devcontainer.json` | Σε νέο Codespace εγκαθιστά το Flask και ρυθμίζει το git |
| `prompts.md` | Πρότυπο για τη δήλωση χρήσης ΑΙ |

Το `bookings.db` δεν περιλαμβάνεται. Φτιάχνεται την πρώτη φορά που τρέχει ο server.

## Πώς το τρέχω στο Codespace

```
pip install -r requirements.txt
export SECRET_KEY='βάλε-εδώ-τυχαίο-μυστικό-κλειδί'
python3 server.py
```

Μετά καρτέλα PORTS ▸ θύρα 8000 ▸ Open in Browser. Για να ξεκινήσετε με άδεια βάση, σταματήστε τον server και σβήστε το `bookings.db`.
Σε υπάρχουσα βάση, η στήλη `user_id` προστίθεται αυτόματα χωρίς να διαγραφούν οι κρατήσεις.

## API

| Αίτημα | Τι κάνει |
|---|---|
| `GET /api/rooms?date=YYYY-MM-DD&time=HH:MM` | Οι αίθουσες, με `free: true/false` για εκείνη την ώρα |
| `POST /api/register` | JSON `{"name", "email", "password"}`. Απαντά 201 με `{id, name, email}` και συνδέει τον χρήστη |
| `POST /api/login` | JSON `{"email", "password"}`. Απαντά 200 με `{id, name, email}` |
| `POST /api/logout` | Αποσυνδέει τον τρέχοντα χρήστη |
| `GET /api/me` | Τα στοιχεία `{id, name, email}` του συνδεδεμένου χρήστη |
| `GET /api/my-bookings` | Οι κρατήσεις του συνδεδεμένου χρήστη: `[{code, room, date, time}]` |
| `POST /api/bookings` | JSON `{"room", "date", "time"}`. Απαιτεί σύνδεση, απαντά 201 με `{code}` |
| `PUT /api/bookings/<code>` | JSON `{"date", "time"}`. Απαιτεί σύνδεση και ιδιοκτησία της κράτησης |
| `DELETE /api/bookings/<code>` | Απαιτεί σύνδεση και ιδιοκτησία της κράτησης |

Η εγγραφή ελέγχει όνομα, email και κωδικό τουλάχιστον 8 χαρακτήρων. Τα email αποθηκεύονται με μικρά γράμματα και οι κωδικοί μόνο ως hash. Οι κρατήσεις παίρνουν όνομα/email από τον λογαριασμό. Ο server ελέγχει ότι η αίθουσα υπάρχει, η ημερομηνία δεν έχει περάσει και δεν είναι Κυριακή, και η ώρα είναι από 09:00 έως 16:00 ακριβώς στην ώρα. Κάθε κράτηση διαρκεί μία ώρα. Ο πίνακας έχει `UNIQUE(room, date, time)`: η ίδια αίθουσα δεν κλείνεται δύο φορές την ίδια ώρα.

## Δοκιμές με curl

Σε δεύτερο τερματικό, με τον server ανοιχτό:

```
curl -c cookies.txt -X POST localhost:8000/api/register -H "Content-Type: application/json" -d '{"name":"Δοκιμή","email":"test@hua.gr","password":"password123"}'
curl -b cookies.txt -X POST localhost:8000/api/bookings -H "Content-Type: application/json" -d '{"room":"A2","date":"2026-12-15","time":"11:00"}'
```

Η εγγραφή επιστρέφει session cookie· το δεύτερο αίτημα χρησιμοποιεί το ίδιο cookie.

## Στο GitHub Pages

Η σελίδα δουλεύει σε λειτουργία επίδειξης, με τα ψεύτικα δεδομένα του `app.js` και χωρίς αποθήκευση, γιατί το GitHub Pages δεν τρέχει το `server.py`. Σε επίδειξη οι αίθουσες B2 στις 10:00, A1 στις 12:00 και Γ1 στις 14:00 φαίνονται πιασμένες κάθε μέρα.
