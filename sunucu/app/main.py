from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import orm_modeller  # noqa: F401
from app.ayarlar import get_ayarlar
from app.hata_isleyici import genel_500_isleyici
from app.rotalar import auth, kartlar, panolar, sutunlar, yonetim
from app.veritabani import Base, engine

app = FastAPI(title="Ekip Görev Panosu API", version="0.1.0")

Base.metadata.create_all(engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_ayarlar().cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Toplam-Kayit"],
)

app.add_exception_handler(Exception, genel_500_isleyici)


@app.get("/")
def kok_rota() -> dict[str, str]:
    return {"mesaj": "Ekip Görev Panosu API'sine hoş geldiniz"}


app.include_router(auth.router)
app.include_router(panolar.router)
app.include_router(sutunlar.router)
app.include_router(kartlar.router)
app.include_router(yonetim.router)
