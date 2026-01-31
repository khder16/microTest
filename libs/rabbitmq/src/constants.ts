export const RABBITMQ_SERVICE = 'RABBITMQ_SERVICE';

export const QUEUES = {
  AUTH: 'auth_queue',
  PRODUCT: 'product_queue',
  IMAGE: 'image_queue',
} as const;

export const MESSAGE_PATTERNS = {
  // Auth patterns
  AUTH_REGISTER: 'auth.register',
  AUTH_LOGIN: 'auth.login',
  AUTH_VALIDATE_TOKEN: 'auth.validate_token',
  AUTH_GET_USER: 'auth.get_user',

  // Product patterns
  PRODUCT_CREATE: 'product.create',
  PRODUCT_UPDATE: 'product.update',
  PRODUCT_DELETE: 'product.delete',
  PRODUCT_GET_ONE: 'product.get_one',
  PRODUCT_GET_ALL: 'product.get_all',
  PRODUCT_GET_BY_MERCHANT: 'product.get_by_merchant',

  // Image patterns
  IMAGE_UPLOAD: 'image.upload',
  IMAGE_DELETE: 'image.delete',
  IMAGE_REORDER: 'image.reorder',
  IMAGE_GET_BY_PRODUCT: 'image.get_by_product',
} as const;

export const EVENT_PATTERNS = {
  // Auth events
  USER_CREATED: 'user.created',
  USER_LOGGED_IN: 'user.logged_in',

  // Product events
  PRODUCT_CREATED: 'product.created',
  PRODUCT_UPDATED: 'product.updated',
  PRODUCT_DELETED: 'product.deleted',

  // Image events
  IMAGES_UPLOADED: 'images.uploaded',
  IMAGES_DELETED: 'images.deleted',
  IMAGES_REORDERED: 'images.reordered',
} as const;
