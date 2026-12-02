/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import slugify from "slugify";
import { useForm, SubmitHandler, useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, Plus, Trash2, Layers, FileText, Package, DollarSign, Image as ImageIcon, Tags } from "lucide-react";

import { Button } from "../ui/button";
import { ImageUploader } from "../shared/ImageUploader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import MultipleSelector from "../ui/multiselect";

import { useGetAllCategoriesQuery } from "@/redux/featured/categories/categoryApi";
import { useAppDispatch } from "@/redux/hooks";
import { setTags } from "@/redux/featured/tags/tagsSlice";
import { setCategories } from "@/redux/featured/categories/categorySlice";
import { updateProductZodSchema } from "./formSchema";
import {
  useGetPaginatedAdminProductsQuery,
  useGetSingleProductQuery,
  useUpdateProductMutation,
} from "@/redux/featured/products/productsApi";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useGetAllTagsQuery } from "@/redux/featured/tags/tagsApi";
import RichTextEditor from "../editor/RichTextEditor";
import VariantManager from "./VariantManager";
import { FeaturesManager, CareInstructionsManager } from "./DynamicFieldsManager";

export type Option = {
  value: string;
  label: string;
  disable?: boolean;
};

const FormSkeleton = () => (
  <div className="flex justify-center items-center h-64">
    <div className="text-sm font-semibold text-gray-500 animate-pulse">Loading Product Form...</div>
  </div>
);

type ProductFormValues = z.infer<typeof updateProductZodSchema>;

export default function EditProductForm({ id }: { id: string }) {
  const [description, setDescription] = useState("");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [updateProduct] = useUpdateProductMutation();
  const { data: editableProduct, isLoading: isProductLoading } = useGetSingleProductQuery(id);
  const { data: categoriesData, isLoading: isCategoriesLoading } = useGetAllCategoriesQuery(undefined);
  const { data: tagsData, isLoading: isTagsLoading } = useGetAllTagsQuery(undefined);
  const [productsLimit, setProductsLimit] = useState(10);
  const { data: allProductsResp, isLoading: isProductsLoading } =
    useGetPaginatedAdminProductsQuery({ limit: productsLimit });

  const allProducts = allProductsResp?.data ?? [];
  const hasMoreProducts = allProducts.length < (allProductsResp?.meta?.total ?? 0);

  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [galleryImage, setGalleryImage] = useState<File[]>([]);
  const [deletedImages, setDeletedImages] = useState<string[]>([]);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(updateProductZodSchema) as unknown as Resolver<ProductFormValues>,
    defaultValues: {
      brandAndCategories: { categories: [], tags: [] },
      description: { name: "", slug: "", unit: "Piece", description: "", status: "publish" },
      productType: "simple",
      productInfo: {
        moq: 1,
        sku: "",
        supplyCapacity: "",
        sampleAvailable: false,
        customizationAvailable: false,
        countryOfOrigin: "Bangladesh",
        leadTime: "",
        width: "",
        height: "",
        length: "",
        weight: "",
        packagingDetails: "",
        price: null,
        currency: "BDT",
        priceUnit: "Piece",
        showPrice: true,
        negotiable: false,
        status: "publish",
      },
      specifications: [{ key: "", value: "" }],
      commission: { regularType: "percentage", regularValue: 0, retailType: "percentage", retailValue: 0 },
      isFeatured: false,
      isTopProduct: false,
      sortOrder: 0,
      relatedProducts: [],
      productHighlights: [],
      featuresAndBenefits: [],
      careInstructions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "specifications",
  });

  // Populate data when editableProduct arrives
  useEffect(() => {
    if (editableProduct) {
      const p: any = editableProduct;
      const defaultVals: any = {
        video: p.video || "",
        brandAndCategories: {
          categories: (p.brandAndCategories?.categories || []).map((c: any) => c._id || c),
          tags: (p.brandAndCategories?.tags || []).map((t: any) => t._id || t),
        },
        description: {
          name: p.description?.name || "",
          slug: p.description?.slug || "",
          unit: p.description?.unit || "Piece",
          description: p.description?.description || "",
          status: p.description?.status || "publish",
        },
        productInfo: {
          moq: p.productInfo?.moq || 1,
          sku: p.productInfo?.sku || "",
          supplyCapacity: p.productInfo?.supplyCapacity || "",
          sampleAvailable: p.productInfo?.sampleAvailable || false,
          customizationAvailable: p.productInfo?.customizationAvailable || false,
          countryOfOrigin: p.productInfo?.countryOfOrigin || "Bangladesh",
          leadTime: p.productInfo?.leadTime || "",
          width: p.productInfo?.width || "",
          height: p.productInfo?.height || "",
          length: p.productInfo?.length || "",
          weight: p.productInfo?.weight || "",
          packagingDetails: p.productInfo?.packagingDetails || "",
          price: p.productInfo?.price ?? null,
          currency: p.productInfo?.currency || "BDT",
          priceUnit: p.productInfo?.priceUnit || "Piece",
          showPrice: p.productInfo?.showPrice !== undefined ? p.productInfo.showPrice : true,
          negotiable: p.productInfo?.negotiable || false,
          status: p.description?.status || "publish",
        },
        productType: p.productType || "simple",
        attributes: p.attributes || [],
        variants: p.variants || [],
        specifications: p.specifications?.length ? p.specifications : [{ key: "", value: "" }],
        productHighlights: p.productHighlights || [],
        featuresAndBenefits: p.featuresAndBenefits || [],
        careInstructions: p.careInstructions || [],
        isFeatured: p.isFeatured || false,
        isTopProduct: p.isTopProduct || false,
        sortOrder: p.sortOrder || 0,
        relatedProducts: (p.relatedProducts || []).map((r: any) => r._id || r),
      };
      setDescription(p.description?.description || "");
      form.reset(defaultVals);
    }
  }, [editableProduct, form]);

  const onSubmit: SubmitHandler<ProductFormValues> = async (data) => {
    const submitToast = toast.loading("Updating Product...");
    try {
      const formData = new FormData();
      if (featuredImage) formData.append("featuredImgFile", featuredImage);
      if (galleryImage.length) galleryImage.forEach((file) => formData.append("galleryImagesFiles", file));

      const sanitizedAttributes = data.attributes?.map((attr) => ({
        ...attr,
        values: attr.values.map((v) => v.trim()).filter(Boolean),
      }));

      const payload = {
        ...data,
        productHighlights: data.productHighlights || [],
        featuresAndBenefits: data.featuresAndBenefits || [],
        careInstructions: data.careInstructions || [],
        attributes: sanitizedAttributes,
        deletedImages,
        description: {
          ...data.description,
          description,
          status: data.productInfo.status,
        },
      };

      formData.append("data", JSON.stringify(payload));
      await updateProduct({ id, formData }).unwrap();
      toast.success("Product updated successfully!", { id: submitToast });
      router.push("/admin/all-product");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update product", { id: submitToast });
    }
  };

  useEffect(() => {
    if (tagsData) dispatch(setTags(tagsData));
    if (categoriesData) dispatch(setCategories(categoriesData));
  }, [dispatch, tagsData, categoriesData]);

  const simplifiedCategories: Option[] =
    categoriesData?.map((cat: any) => ({ value: cat._id, label: cat.name })) ?? [];

  const simplifiedTags: Option[] =
    tagsData?.data?.map((tag: any) => ({ value: tag._id, label: tag.name })) ?? [];

  const simplifiedProducts: Option[] =
    allProducts?.map((prod: any) => ({ value: prod._id, label: prod.description?.name || "Product" })) ?? [];

  if (isProductLoading) return <FormSkeleton />;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MAIN COLUMN */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: General Info */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <FileText className="w-5 h-5 text-[#eb1c24]" />
              <h2 className="text-base font-bold text-gray-900">General Product Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="description.name"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel className="text-xs font-bold text-gray-700 uppercase">Product Title *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Product title"
                        className="h-10 text-sm"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          form.setValue("description.slug", slugify(e.target.value, { lower: true, strict: true }));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description.slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-500">URL Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="slug" className="h-9 text-xs bg-gray-50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Product Structure</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="simple">Simple (Single Specification)</SelectItem>
                        <SelectItem value="variable">Variable (Colors, Sizes, Materials)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description.description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold text-gray-700 uppercase">Product Description & Overview</FormLabel>
                  <RichTextEditor value={description} onChange={(c: any) => setDescription(c)} />
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Card 2: B2B Sourcing Terms & Pricing */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Package className="w-5 h-5 text-[#eb1c24]" />
              <h2 className="text-base font-bold text-gray-900">B2B Sourcing, MOQ & Wholesale Terms</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="productInfo.moq"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold text-gray-700">Minimum Order Quantity (MOQ) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        className="h-10 text-sm font-semibold"
                        value={field.value || ""}
                        onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description.unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold text-gray-700">Sourcing Unit *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-10 text-sm">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Piece">Piece</SelectItem>
                        <SelectItem value="KG">KG</SelectItem>
                        <SelectItem value="Ton">Ton</SelectItem>
                        <SelectItem value="Meter">Meter</SelectItem>
                        <SelectItem value="Liter">Liter</SelectItem>
                        <SelectItem value="Box">Box</SelectItem>
                        <SelectItem value="Carton">Carton</SelectItem>
                        <SelectItem value="Set">Set</SelectItem>
                        <SelectItem value="Dozen">Dozen</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-600">Product SKU / Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. B2B-001" className="h-10 text-sm" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Optional Wholesale Price Box */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                <DollarSign size={14} className="text-[#eb1c24]" /> Wholesale Price (Optional)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormField
                  control={form.control}
                  name="productInfo.price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-gray-600">Price Amount</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g. 250"
                          min="0"
                          className="h-9 text-sm bg-white"
                          value={field.value !== null && field.value !== undefined ? field.value : ""}
                          onChange={(e) => field.onChange(e.target.value === "" ? null : parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productInfo.currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-gray-600">Currency</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "BDT"}>
                        <FormControl>
                          <SelectTrigger className="h-9 text-sm bg-white">
                            <SelectValue placeholder="Currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BDT">BDT (৳)</SelectItem>
                          <SelectItem value="USD">USD ($)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productInfo.priceUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-gray-600">Unit Label</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Piece" className="h-9 text-sm bg-white" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <FormField
                  control={form.control}
                  name="productInfo.showPrice"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border bg-white p-2.5 shadow-2xs">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Show Price Publicly</FormLabel>
                        <p className="text-[10px] text-gray-400">Off = &quot;Contact for Price&quot;</p>
                      </div>
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productInfo.negotiable"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border bg-white p-2.5 shadow-2xs">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Price Negotiable</FormLabel>
                        <p className="text-[10px] text-gray-400">Depends on order volume</p>
                      </div>
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Logistics & Capabilities */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <FormField
                control={form.control}
                name="productInfo.supplyCapacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Supply Capacity</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 10,000 Pcs / Month" className="h-9 text-xs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.leadTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Lead Time</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 7-15 days" className="h-9 text-xs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.countryOfOrigin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Country of Origin</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Bangladesh" className="h-9 text-xs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <FormField
                control={form.control}
                name="productInfo.sampleAvailable"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3 bg-gray-50/50">
                    <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Sample Available?</FormLabel>
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.customizationAvailable"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3 bg-gray-50/50">
                    <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">OEM / Customization?</FormLabel>
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Card 3: Variants */}
          {form.watch("productType") === "variable" && (
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <Layers className="w-5 h-5 text-[#eb1c24]" />
                <h2 className="text-base font-bold text-gray-900">Product Variations & Attributes</h2>
              </div>
              <VariantManager form={form} />
            </div>
          )}

          {/* Card 4: Custom Specifications */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-700" />
                <h2 className="text-base font-bold text-gray-900">Custom Specifications</h2>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ key: "", value: "" })} className="text-xs h-8">
                <Plus size={14} className="mr-1" /> Add Specification
              </Button>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3">
                  <FormField
                    control={form.control}
                    name={`specifications.${index}.key`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Property (e.g. Fabric)" className="h-9 text-xs" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`specifications.${index}.value`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Value (e.g. 100% Cotton)" className="h-9 text-xs" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="text-gray-400 hover:text-red-500 h-9 w-9">
                    <Trash2 size={15} />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Card 5: Highlights */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-5">
            <h2 className="text-base font-bold text-gray-900 pb-2 border-b border-gray-100">Features, Highlights & Instructions</h2>
            <div className="space-y-6">
              <FeaturesManager form={form} name="productHighlights" label="Product Highlights" />
              <FeaturesManager form={form} name="featuresAndBenefits" label="Features & Benefits" />
              <CareInstructionsManager form={form} name="careInstructions" label="Care & Handling Instructions" />
            </div>
          </div>
        </div>

        {/* SIDEBAR COLUMN */}
        <div className="lg:col-span-4 space-y-6">
          {/* Status & Update Button */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b">Publishing Status</h3>
            <FormField
              control={form.control}
              name="description.status"
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-10 text-xs">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="publish">🟢 Publish to Catalog</SelectItem>
                      <SelectItem value="draft">🟡 Draft (Hidden)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-2 flex flex-col gap-2">
              <Button type="submit" disabled={form.formState.isSubmitting} className="w-full bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold h-10 shadow-sm">
                {form.formState.isSubmitting ? "Updating..." : "Update Product"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.setValue("description.status", "draft");
                  form.setValue("productInfo.status", "draft");
                  form.handleSubmit(onSubmit)();
                }}
                className="w-full h-9 text-xs"
              >
                <Save size={14} className="mr-1.5" /> Save as Draft
              </Button>
            </div>
          </div>

          {/* Product Media */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <ImageIcon className="w-4 h-4 text-[#eb1c24]" />
              <h3 className="font-bold text-sm text-gray-900">Product Media</h3>
            </div>
            <ImageUploader
              EditableProcut={editableProduct}
              setGalleryImage={setGalleryImage}
              setFeaturedImage={setFeaturedImage}
              setDeletedImages={setDeletedImages}
              deletedImages={deletedImages}
            />
          </div>

          {/* Categories & Tags */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Tags className="w-4 h-4 text-[#eb1c24]" />
              <h3 className="font-bold text-sm text-gray-900">Organization</h3>
            </div>

            <FormField
              control={form.control}
              name="brandAndCategories.categories"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">Categories *</FormLabel>
                  <FormControl>
                    <MultipleSelector
                      value={
                        (field.value || [])
                          .map((val) => simplifiedCategories.find((opt) => opt.value === val))
                          .filter(Boolean) as Option[]
                      }
                      onChange={(opts) => field.onChange(opts.map((o) => o.value))}
                      defaultOptions={simplifiedCategories}
                      placeholder="Select categories..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="brandAndCategories.tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">Tags</FormLabel>
                  <FormControl>
                    <MultipleSelector
                      value={
                        (field.value || [])
                          .map((val) => simplifiedTags.find((opt) => opt.value === val))
                          .filter(Boolean) as Option[]
                      }
                      onChange={(opts) => field.onChange(opts.map((o) => o.value))}
                      defaultOptions={simplifiedTags}
                      placeholder="Select tags..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Badges */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-3">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b">Showcase Badges</h3>

            <FormField
              control={form.control}
              name="isFeatured"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-2.5 bg-gray-50/50">
                  <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Featured in Showcase</FormLabel>
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isTopProduct"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-2.5 bg-gray-50/50">
                  <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Top Reviewed Supplier Item</FormLabel>
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>
      </form>
    </Form>
  );
}
