const prisma = require('../utils/prismaClient');
const { removeUploadedFile } = require('../middlewares/upload');

async function getCategories(_req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' },
    });
    return res.status(200).json({ data: categories });
  } catch (error) {
    return next(error);
  }
}

async function getItems(req, res, next) {
  try {
    const { search, categoryId } = req.query;
    const where = {};

    if (categoryId) {
      const parsedCategoryId = Number(categoryId);
      if (Number.isNaN(parsedCategoryId)) {
        return res.status(400).json({ message: 'categoryId harus berupa angka' });
      }
      where.categoryId = parsedCategoryId;
    }

    if (search) {
      where.OR = [
        { code: { contains: search } },
        { name: { contains: search } },
        { notes: { contains: search } },
      ];
    }

    const items = await prisma.item.findMany({
      where,
      include: {
        category: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { id: 'desc' },
    });

    const totalItems = items.length;
    const totalAmount = items.reduce((sum, item) => sum + Number(item.amount), 0);

    return res.status(200).json({
      totalItems,
      totalAmount,
      data: items,
    });
  } catch (error) {
    return next(error);
  }
}

async function createItem(req, res, next) {
  try {
    const { code, name, amount, picEmail, notes, categoryId } = req.body;

    if (!code || !name || amount === undefined || !picEmail || !categoryId) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Field wajib belum lengkap' });
    }

    const parsedAmount = Number(amount);
    const parsedCategoryId = Number(categoryId);

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0 || Number.isNaN(parsedCategoryId)) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Amount atau categoryId tidak valid' });
    }

    const category = await prisma.category.findUnique({ where: { id: parsedCategoryId } });
    if (!category) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    }

    const item = await prisma.item.create({
      data: {
        code,
        name,
        amount: parsedAmount,
        picEmail,
        notes: notes || null,
        imagePath: req.file ? `/uploads/${req.file.filename}` : null,
        categoryId: parsedCategoryId,
        userId: req.user.userId,
      },
      include: { category: true },
    });

    return res.status(201).json({
      message: 'Item berhasil dibuat',
      data: item,
    });
  } catch (error) {
    if (req.file) removeUploadedFile(req.file.filename);
    return next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'ID tidak valid' });
    }

    const existing = await prisma.item.findUnique({ where: { id } });
    if (!existing) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(404).json({ message: 'Item tidak ditemukan' });
    }

    if (existing.userId !== req.user.userId) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(403).json({ message: 'Forbidden: bukan pemilik data' });
    }

    const { code, name, amount, picEmail, notes, categoryId } = req.body;
    const updateData = {};

    if (code !== undefined) updateData.code = code;
    if (name !== undefined) updateData.name = name;
    if (picEmail !== undefined) updateData.picEmail = picEmail;
    if (notes !== undefined) updateData.notes = notes;

    if (amount !== undefined) {
      const parsedAmount = Number(amount);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(400).json({ message: 'Amount tidak valid' });
      }
      updateData.amount = parsedAmount;
    }

    if (categoryId !== undefined) {
      const parsedCategoryId = Number(categoryId);
      const category = await prisma.category.findUnique({ where: { id: parsedCategoryId } });
      if (!category) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(404).json({ message: 'Kategori tidak ditemukan' });
      }
      updateData.categoryId = parsedCategoryId;
    }

    const oldImagePath = existing.imagePath;
    if (req.file) {
      updateData.imagePath = `/uploads/${req.file.filename}`;
    }

    const updated = await prisma.item.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    if (req.file && oldImagePath) {
      removeUploadedFile(oldImagePath);
    }

    return res.status(200).json({
      message: 'Item berhasil diperbarui',
      data: updated,
    });
  } catch (error) {
    if (req.file) removeUploadedFile(req.file.filename);
    return next(error);
  }
}

async function deleteItem(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'ID tidak valid' });
    }

    const existing = await prisma.item.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Item tidak ditemukan' });
    }

    if (existing.userId !== req.user.userId) {
      return res.status(403).json({ message: 'Forbidden: bukan pemilik data' });
    }

    await prisma.item.delete({ where: { id } });

    if (existing.imagePath) {
      removeUploadedFile(existing.imagePath);
    }

    return res.status(200).json({ message: 'Item berhasil dihapus' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCategories,
  getItems,
  createItem,
  updateItem,
  deleteItem,
};