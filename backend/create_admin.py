"""
Script untuk membuat akun admin pertama kali (karena sistem ini tidak punya
halaman registrasi admin lewat web -- sesuai RPD, akun admin dibuat manual).

Cara pakai:
    python create_admin.py
"""
from app.core.database import SessionLocal, Base, engine
from app.core.security import hash_password
from app.models.admin import Admin

Base.metadata.create_all(bind=engine)


def main():
    db = SessionLocal()
    username = input("Username admin: ").strip()
    password = input("Password admin: ").strip()

    existing = db.query(Admin).filter(Admin.username == username).first()
    if existing:
        print(f"Username '{username}' sudah terdaftar.")
        return

    new_admin = Admin(username=username, password_hash=hash_password(password), role="admin")
    db.add(new_admin)
    db.commit()
    print(f"Admin '{username}' berhasil dibuat.")


if __name__ == "__main__":
    main()
