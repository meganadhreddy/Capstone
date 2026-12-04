import { Router, Request, Response } from 'express';
import { db } from '../config/db.ts';
import { requireAdmin } from '../middleware/auth.ts';

const router = Router();

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const categories = await db.listCategories();
    res.json({ categories });
  } catch {
    res.status(500).json({ message: 'Failed to load categories.' });
  }
});

router.post('/categories', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { name, description, image, order } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    const slug = slugify(name);
    const category = await db.createCategory({
      name: name.trim(),
      slug,
      description: typeof description === 'string' ? description.trim() : '',
      image: typeof image === 'string' && image.trim() ? image.trim() : '/src/assets/images/product_raw_honey_jar_1796375799574.jpg',
      order: typeof order === 'number' ? order : 99,
    });
    res.status(201).json({ category });
  } catch {
    res.status(500).json({ message: 'Failed to create category.' });
  }
});

router.delete('/categories/:id', requireAdmin, async (req: Request, res: Response) => {
  const ok = await db.deleteCategory(String(req.params.id));
  if (!ok) return res.status(404).json({ message: 'Category not found.' });
  res.json({ message: 'Category deleted.' });
});

router.get('/products', async (req: Request, res: Response) => {
  try {
    let products = await db.listProducts();
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = 'popular',
      featured,
      bestSeller,
      newArrival,
      page = '1',
      limit = '12',
    } = req.query as Record<string, string | undefined>;

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    }

    if (category && category !== 'all') {
      const catClean = category.trim().toLowerCase();
      products = products.filter(
        (p) => p.categorySlug.toLowerCase() === catClean || p.category.toLowerCase() === catClean
      );
    }

    if (featured === 'true') products = products.filter((p) => p.featured);
    if (bestSeller === 'true') products = products.filter((p) => p.bestSeller);
    if (newArrival === 'true') products = products.filter((p) => p.newArrival);

    const minP = minPrice ? Number(minPrice) : 0;
    const maxP = maxPrice ? Number(maxPrice) : Infinity;
    if (!Number.isNaN(minP) || !Number.isNaN(maxP)) {
      products = products.filter((p) => {
        const eff = p.discountPrice ?? p.price;
        return eff >= (Number.isNaN(minP) ? 0 : minP) && eff <= (Number.isNaN(maxP) ? Infinity : maxP);
      });
    }

    switch (sort) {
      case 'price-asc':
        products.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
        break;
      case 'price-desc':
        products.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
        break;
      case 'newest':
        products.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'rating':
        products.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
      default:
        products.sort((a, b) => b.popularity - a.popularity);
        break;
    }

    const total = products.length;
    const pageNum = Math.max(1, parseInt(page || '1', 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit || '12', 10) || 12));
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const start = (pageNum - 1) * limitNum;
    const paginated = products.slice(start, start + limitNum);

    res.json({
      products: paginated,
      total,
      page: pageNum,
      totalPages,
    });
  } catch {
    res.status(500).json({ message: 'Failed to load products.' });
  }
});

router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await db.findProductByIdOrSlug(String(req.params.id));
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    const reviews = await db.listReviews(product._id);
    res.json({ product, reviews });
  } catch {
    res.status(500).json({ message: 'Failed to fetch product details.' });
  }
});

router.post('/products', requireAdmin, async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    if (typeof body.name !== 'string' || !body.name.trim() || typeof body.price !== 'number' || body.price < 0) {
      return res.status(400).json({ message: 'Product name and valid price are required.' });
    }
    const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'Pure Honey';
    const slug = `${slugify(body.name)}-${Date.now().toString(36).slice(-4)}`;
    const product = await db.createProduct({
      name: body.name.trim(),
      slug,
      shortDescription: typeof body.shortDescription === 'string' ? body.shortDescription.trim() : '',
      description: typeof body.description === 'string' && body.description.trim() ? body.description.trim() : body.name.trim(),
      category,
      categorySlug: slugify(category),
      price: Number(body.price),
      discountPrice: typeof body.discountPrice === 'number' && body.discountPrice > 0 ? Number(body.discountPrice) : undefined,
      images: Array.isArray(body.images) && body.images.length ? body.images : ['/src/assets/images/product_raw_honey_jar_1796375799574.jpg'],
      stock: typeof body.stock === 'number' ? Math.max(0, body.stock) : 20,
      sizes: Array.isArray(body.sizes) && body.sizes.length ? body.sizes : [{ label: '250g Jar', priceDelta: 0 }],
      ingredients: Array.isArray(body.ingredients) ? body.ingredients : ['Pure Raw Honey'],
      rating: 4.9,
      reviewCount: 0,
      featured: Boolean(body.featured),
      bestSeller: Boolean(body.bestSeller),
      newArrival: body.newArrival !== undefined ? Boolean(body.newArrival) : true,
      model3DType: body.model3DType || 'honey-jar',
      popularity: 100,
    });
    res.status(201).json({ product });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ message: 'Could not create product.' });
  }
});

router.put('/products/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const patch: Record<string, any> = {};
    const allowed = [
      'name',
      'shortDescription',
      'description',
      'category',
      'price',
      'discountPrice',
      'images',
      'stock',
      'sizes',
      'ingredients',
      'featured',
      'bestSeller',
      'newArrival',
      'model3DType',
    ];
    for (const k of allowed) {
      if (body[k] !== undefined) patch[k] = body[k];
    }
    if (patch.category) patch.categorySlug = slugify(String(patch.category));
    const updated = await db.updateProduct(String(req.params.id), patch);
    if (!updated) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product: updated });
  } catch {
    res.status(500).json({ message: 'Could not update product.' });
  }
});

router.delete('/products/:id', requireAdmin, async (req: Request, res: Response) => {
  const ok = await db.deleteProduct(String(req.params.id));
  if (!ok) return res.status(404).json({ message: 'Product not found.' });
  res.json({ message: 'Product deleted.' });
});

export default router;
