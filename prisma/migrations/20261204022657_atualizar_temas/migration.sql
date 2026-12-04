/*
  Warnings:

  - You are about to drop the `Dicas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Noticia` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Participantes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Simulado` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Usuario` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `VideoAula` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "Area" AS ENUM ('FISICA', 'HUMANA', 'CARTOGRAFIA');

-- DropTable
DROP TABLE "Dicas";

-- DropTable
DROP TABLE "Noticia";

-- DropTable
DROP TABLE "Participantes";

-- DropTable
DROP TABLE "Simulado";

-- DropTable
DROP TABLE "Usuario";

-- DropTable
DROP TABLE "VideoAula";

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "senha" VARCHAR(255) NOT NULL,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tema" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "codigoApi" TEXT,
    "descricao" TEXT NOT NULL,
    "area" "Area" NOT NULL DEFAULT 'HUMANA',
    "resumo" VARCHAR(255) NOT NULL,
    "introducao" TEXT NOT NULL,
    "urlImagem" VARCHAR(500),
    "creditoImagem" VARCHAR(255),
    "tempoLeitura" INTEGER NOT NULL DEFAULT 5,
    "curiosidade" TEXT,
    "pontosResumo" TEXT[],
    "palavrasChave" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tema_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Secao" (
    "id" SERIAL NOT NULL,
    "ordem" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "saibaMais" TEXT,
    "urlImagem" VARCHAR(500),
    "legendaImagem" TEXT,
    "temaId" INTEGER NOT NULL,

    CONSTRAINT "Secao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conceito" (
    "id" SERIAL NOT NULL,
    "termo" TEXT NOT NULL,
    "definicao" TEXT NOT NULL,
    "temaId" INTEGER NOT NULL,

    CONSTRAINT "Conceito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fonte" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "temaId" INTEGER NOT NULL,

    CONSTRAINT "Fonte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "noticias" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "resumo" VARCHAR(255) NOT NULL,
    "conteudo" TEXT NOT NULL,
    "urlImagem" VARCHAR(500),
    "fonte" VARCHAR(500),
    "dataPublicacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "noticias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "carreiras" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(150) NOT NULL,
    "descricao" TEXT,
    "cursosRelacionados" TEXT[],
    "habilidades" TEXT[],
    "img" VARCHAR(500),
    "salarioMedio" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "carreiras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dicas" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "conteudo" TEXT NOT NULL,
    "foto" VARCHAR(500),
    "temaId" INTEGER,

    CONSTRAINT "dicas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estagios" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "descricao" TEXT NOT NULL,
    "cursosRelacionados" TEXT[],
    "empresa" VARCHAR(150),
    "requisitos" TEXT,
    "urlInscricao" VARCHAR(500),
    "dataPublicacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estagios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulados" (
    "id" SERIAL NOT NULL,
    "conteudo" TEXT NOT NULL,
    "pergunta" TEXT NOT NULL,
    "opcaoA" TEXT NOT NULL,
    "opcaoB" TEXT NOT NULL,
    "opcaoC" TEXT NOT NULL,
    "opcaoD" TEXT NOT NULL,
    "opcaoE" TEXT NOT NULL,
    "respostaCorreta" VARCHAR(1) NOT NULL,
    "explicacao" TEXT NOT NULL,
    "materia" VARCHAR(100) NOT NULL,
    "urlImagem" VARCHAR(500),
    "temaId" INTEGER,

    CONSTRAINT "simulados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "video_aulas" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "descricao" TEXT NOT NULL,
    "urlMidia" VARCHAR(500) NOT NULL,
    "temaId" INTEGER,

    CONSTRAINT "video_aulas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participantes" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(150) NOT NULL,
    "curso" VARCHAR(100) NOT NULL,
    "foto" VARCHAR(500) NOT NULL,
    "idade" INTEGER NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participantes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Tema_slug_key" ON "Tema"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "participantes_email_key" ON "participantes"("email");

-- AddForeignKey
ALTER TABLE "Secao" ADD CONSTRAINT "Secao_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conceito" ADD CONSTRAINT "Conceito_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Fonte" ADD CONSTRAINT "Fonte_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dicas" ADD CONSTRAINT "dicas_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulados" ADD CONSTRAINT "simulados_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_aulas" ADD CONSTRAINT "video_aulas_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE SET NULL ON UPDATE CASCADE;
