// src/firebase/storage.js
// Firebase Storage for uploading images

import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import app from './config';

const storage = getStorage(app);

/**
 * Upload item image to Firebase Storage
 * @param {File} file - Image file from input
 * @param {string} supplierId - Supplier's user ID
 * @param {string} itemName - Name of the item (for filename)
 * @returns {Promise<{success: boolean, imageUrl?: string, error?: string}>}
 */
export const uploadItemImage = async (file, supplierId, itemName) => {
  try {
    // Validate file
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: 'Only JPG, PNG, and WEBP images are allowed' };
    }

    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return { success: false, error: 'Image size must be less than 5MB' };
    }

    // Create unique filename
    const timestamp = Date.now();
    const cleanItemName = itemName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const filename = `${supplierId}_${cleanItemName}_${timestamp}.${file.type.split('/')[1]}`;
    
    // Create storage reference
    const storageRef = ref(storage, `items/${supplierId}/${filename}`);

    // Upload file
    console.log('Uploading image...');
    await uploadBytes(storageRef, file);

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);

    console.log('Image uploaded successfully:', downloadURL);
    return { success: true, imageUrl: downloadURL };

  } catch (error) {
    console.error('Error uploading image:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to upload image' 
    };
  }
};

/**
 * Delete image from Firebase Storage
 * @param {string} imageUrl - Full URL of the image
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const deleteItemImage = async (imageUrl) => {
  try {
    if (!imageUrl) {
      return { success: false, error: 'No image URL provided' };
    }

    // Extract the path from the URL
    const baseUrl = 'https://firebasestorage.googleapis.com/v0/b/';
    if (!imageUrl.startsWith(baseUrl)) {
      return { success: false, error: 'Invalid image URL' };
    }

    // Create reference from URL
    const imageRef = ref(storage, imageUrl);
    
    // Delete the file
    await deleteObject(imageRef);

    console.log('Image deleted successfully');
    return { success: true };

  } catch (error) {
    console.error('Error deleting image:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to delete image' 
    };
  }
};

/**
 * Compress image before upload (optional - for better performance)
 * @param {File} file - Original image file
 * @param {number} maxWidth - Maximum width in pixels
 * @param {number} maxHeight - Maximum height in pixels
 * @param {number} quality - Image quality (0-1)
 * @returns {Promise<Blob>}
 */
export const compressImage = (file, maxWidth = 800, maxHeight = 800, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            resolve(blob);
          },
          file.type,
          quality
        );
      };

      img.onerror = reject;
    };

    reader.onerror = reject;
  });
};

export default storage;
