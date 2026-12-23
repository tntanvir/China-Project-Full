import { prisma } from "../../shared/prisma";
import { Product } from "@prisma/client";
import { fileUploader } from "../../helper/fileUploader";
import { sanitizeProductImageList } from "../../shared/productImages";

const parseJsonValue = (value: any, fallback: any) => {
    if (value === undefined || value === null || value === "") {
        return fallback;
    }

    if (typeof value !== "string") {
        return value;
    }

    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
};

const toFloat = (value: any, fallback = 0) => {
    if (value === undefined || value === null || value === "") {
        return fallback;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const toInt = (value: any, fallback = 0) => {
    if (value === undefined || value === null || value === "") {
        return fallback;
    }

    const parsed = Number.parseInt(String(value), 10);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const toBoolean = (value: any, fallback = false) => {
    if (value === undefined || value === null || value === "") {
        return fallback;
    }

    if (typeof value === "boolean") {
        return value;
    }

    return value === "true";
};

const normalizeProductPayload = (payload: any) => {
    const data: any = { ...payload };
    delete data.imageUrls;

    if (payload.price !== undefined) data.price = toFloat(payload.price);
    if (payload.stock !== undefined) data.stock = toInt(payload.stock);
    if (payload.minOrderQty !== undefined) data.minOrderQty = toInt(payload.minOrderQty, 1);
    if (payload.leadTimeDays !== undefined) data.leadTimeDays = toInt(payload.leadTimeDays, 1);
    if (payload.rating !== undefined) data.rating = toFloat(payload.rating);
    if (payload.isFeatured !== undefined) data.isFeatured = toBoolean(payload.isFeatured);
    if (payload.tags !== undefined) data.tags = parseJsonValue(payload.tags, []);
    if (payload.specifications !== undefined) data.specifications = parseJsonValue(payload.specifications, {});
    if (payload.imageUrls !== undefined) {
        data.images = parseJsonValue(payload.imageUrls, []);
    } else if (payload.images !== undefined) {
        data.images = parseJsonValue(payload.images, []);
    }

    return data;
};

const createProduct = async (payload: any, files: any): Promise<Product> => {
    const normalizedPayload = normalizeProductPayload(payload);
    let images: string[] = Array.isArray(normalizedPayload.images) ? normalizedPayload.images : [];

    // Handle image uploads to Cloudinary
    if (files && files.length > 0) {
        for (const file of files) {
            const uploaded = await fileUploader.uploadToCloudinary(file.path, "products");
            images.push(uploaded.url);
        }
    }

    // Generate unique slug
    const slug = normalizedPayload.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now();

    const result = await prisma.product.create({
        data: {
            ...normalizedPayload,
            slug,
            images,
        },
    });

    return result;
};

const getAllProducts = async (filters: any) => {
    const { category, searchTerm } = filters;
    const whereConditions: any = {};

    if (category) {
        whereConditions.category = category;
    }

    if (searchTerm) {
        whereConditions.OR = [
            { name: { contains: searchTerm, mode: "insensitive" } },
            { description: { contains: searchTerm, mode: "insensitive" } },
        ];
    }

    const result = await prisma.product.findMany({
        where: whereConditions,
        orderBy: { createdAt: "desc" },
    });

    return result.map((product) => ({
        ...product,
        images: sanitizeProductImageList(product.images, product.category, product.name),
    }));
};

const getProductById = async (id: string): Promise<Product | null> => {
    const result = await prisma.product.findUnique({
        where: { id },
    });
    if (!result) return null;
    return {
        ...result,
        images: sanitizeProductImageList(result.images, result.category, result.name),
    };
};

const updateProduct = async (id: string, payload: any, files: any): Promise<Product> => {
    const normalizedPayload = normalizeProductPayload(payload);
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
        throw new Error("Product not found");
    }

    const hasExplicitImages = payload.imageUrls !== undefined || payload.images !== undefined;
    const baseImages: string[] = hasExplicitImages && Array.isArray(normalizedPayload.images)
        ? [...normalizedPayload.images]
        : [...existingProduct.images];

    // Append newly uploaded files
    const uploadedFiles = Array.isArray(files) ? files : [];
    for (const file of uploadedFiles) {
        const uploaded = await fileUploader.uploadToCloudinary(file.path, "products");
        baseImages.push(uploaded.url);
    }

    const dataToUpdate: any = { ...normalizedPayload };
    if (hasExplicitImages || uploadedFiles.length > 0) {
        dataToUpdate.images = baseImages.slice(0, 5);
    } else {
        delete dataToUpdate.images;
    }

    // Update slug if name is changed
    if (normalizedPayload.name && normalizedPayload.name !== existingProduct.name) {
        dataToUpdate.slug = normalizedPayload.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now();
    }

    const result = await prisma.product.update({
        where: { id },
        data: dataToUpdate,
    });

    return result;
};

const deleteProduct = async (id: string): Promise<Product> => {
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
        throw new Error("Product not found");
    }

    const result = await prisma.product.delete({
        where: { id },
    });

    return result;
};

export const ProductService = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
};
