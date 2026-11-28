export const modules = {
  "categories": {
    "label": "Danh mục",
    "fields": [
      "name"
    ]
  },
  "brands": {
    "label": "Thương hiệu",
    "fields": [
      "name"
    ]
  },
  "products": {
    "label": "Sản phẩm",
    "fields": [
      "name",
      "category",
      "brand",
      "price",
      "unit",
      "description",
      "images",
      "published"
    ]
  },
  "projects-public": {
    "label": "Công trình trưng bày",
    "fields": [
      "name",
      "description",
      "images",
      "published"
    ]
  },
  "textures": {
    "label": "Mẫu vân vật liệu",
    "fields": [
      "name",
      "images"
    ]
  },
  "materials": {
    "label": "Vật tư",
    "fields": [
      "name",
      "sku",
      "unit",
      "cost",
      "price",
      "supplier"
    ]
  },
  "suppliers": {
    "label": "Nhà cung cấp",
    "fields": [
      "name",
      "phone",
      "address"
    ]
  },
  "customers": {
    "label": "Khách hàng",
    "fields": [
      "name",
      "phone",
      "address"
    ]
  },
  "projects": {
    "label": "Công trình",
    "fields": [
      "name",
      "customer",
      "status",
      "address"
    ]
  },
  "measurements": {
    "label": "Đo đạc",
    "fields": [
      "name",
      "project",
      "width",
      "height",
      "length",
      "quantity",
      "notes",
      "images"
    ]
  },
  "designs": {
    "label": "Thiết kế",
    "fields": [
      "name",
      "project",
      "template",
      "width",
      "height",
      "length",
      "panels",
      "color",
      "notes"
    ]
  },
  "bom-templates": {
    "label": "Định mức vật tư",
    "fields": [
      "name",
      "template",
      "notes"
    ]
  },
  "quotes": {
    "label": "Báo giá",
    "fields": [
      "name",
      "customer",
      "project",
      "amount",
      "status",
      "notes"
    ]
  },
  "purchases": {
    "label": "Nhập hàng",
    "fields": [
      "name",
      "supplier",
      "amount",
      "notes"
    ]
  },
  "stock-movements": {
    "label": "Nhập xuất kho",
    "fields": [
      "name",
      "material",
      "quantity",
      "direction",
      "project",
      "notes"
    ]
  },
  "workers": {
    "label": "Danh sách thợ",
    "fields": [
      "name",
      "phone",
      "dailyRate"
    ]
  },
  "attendance": {
    "label": "Chấm công",
    "fields": [
      "worker",
      "date",
      "session",
      "project",
      "dailyRate"
    ]
  },
  "payroll": {
    "label": "Chốt lương",
    "fields": [
      "worker",
      "from",
      "to",
      "advance",
      "bonus",
      "paid",
      "notes"
    ]
  },
  "finance": {
    "label": "Thu chi & công nợ",
    "fields": [
      "name",
      "project",
      "direction",
      "amount",
      "date",
      "notes"
    ]
  },
  "inquiries": {
    "label": "Yêu cầu báo giá",
    "fields": [
      "name",
      "phone",
      "description"
    ]
  },
  "settings": {
    "label": "Cấu hình",
    "fields": [
      "name",
      "value"
    ]
  }
} as Record<string,{label:string;fields:string[]}>;
