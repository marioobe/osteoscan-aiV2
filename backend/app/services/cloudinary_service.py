"""
Service untuk menyimpan foto ke Cloudinary.
Sesuai RPD Bagian 2.3 — foto TIDAK disimpan di folder lokal server,
karena bisa hilang saat redeploy. Yang disimpan di database cuma URL-nya.
"""
import cloudinary
import cloudinary.uploader
from app.core.config import settings

cloudinary.config(
    cloud_name=settings.cloudinary_cloud_name,
    api_key=settings.cloudinary_api_key,
    api_secret=settings.cloudinary_api_secret,
)


def upload_image_to_cloudinary(file_bytes: bytes, folder: str = "osteoscan_uploads") -> str:
    """
    Upload bytes gambar ke Cloudinary, return URL gambar yang sudah tersimpan.
    Dipanggil dari router upload setiap ada foto baru dari user.
    """
    result = cloudinary.uploader.upload(
        file_bytes,
        folder=folder,
        resource_type="image",
    )
    return result["secure_url"]
