// src/pages/supplier/ManageItems.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2, FiImage, FiLogOut } from 'react-icons/fi';
import { useStore } from '../../store/useStore';
import { getSupplierItems, createItem, updateItem } from '../../firebase/database';
import { uploadItemImage, compressImage } from '../../firebase/storage';
import { logoutUser } from '../../firebase/auth';

const MAJORS = [
  'Engineering',
  'Chemistry',
  'Pharmacy',
  'Physics',
  'Computer Science',
  'Biology',
  'Mathematics'
];

const ManageItems = () => {
  const navigate = useNavigate();
  const { user, profile, clearUser } = useStore();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    major: profile?.shopMajor || ''
  });
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Load supplier's items
  useEffect(() => {
    loadItems();
  }, [user]);

  const loadItems = async () => {
    if (!user) return;
    
    setLoading(true);
    const result = await getSupplierItems(user.uid);
    setLoading(false);

    if (result.success) {
      setItems(result.data);
    } else {
      toast.error('Failed to load items');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG, and WEBP images are allowed');
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.price || !formData.quantity || !formData.major) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (parseFloat(formData.price) <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }

    if (parseInt(formData.quantity) < 0) {
      toast.error('Quantity cannot be negative');
      return;
    }

    setUploading(true);

    try {
      let imageUrl = null;

      // Upload image if selected
      if (imageFile) {
        toast.loading('Uploading image...', { id: 'upload' });
        
        // Compress image for better performance
        const compressedImage = await compressImage(imageFile, 800, 800, 0.8);
        
        const uploadResult = await uploadItemImage(
          compressedImage,
          user.uid, 
          formData.name
        );

        toast.dismiss('upload');

        if (!uploadResult.success) {
          toast.error(uploadResult.error || 'Failed to upload image');
          setUploading(false);
          return;
        }

        imageUrl = uploadResult.imageUrl;
        toast.success('Image uploaded!');
      }

      // Create item in database
      const itemData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        major: formData.major,
        imageUrl: imageUrl
      };

      const result = await createItem(user.uid, itemData);

      if (result.success) {
        toast.success('Item added successfully!');
        
        // Reset form
        setFormData({
          name: '',
          description: '',
          price: '',
          quantity: '',
          major: profile?.shopMajor || ''
        });
        setImageFile(null);
        setImagePreview(null);
        setShowAddForm(false);
        
        // Reload items
        loadItems();
      } else {
        toast.error(result.error || 'Failed to add item');
      }

    } catch (error) {
      console.error('Error adding item:', error);
      toast.error('Something went wrong');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    clearUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">📦 Manage Items</h1>
            <p className="text-gray-600">{profile?.shopName}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/supplier')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Dashboard
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Add Item Button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="mb-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-semibold"
        >
          <FiPlus /> {showAddForm ? 'Cancel' : 'Add New Item'}
        </button>

        {/* Add Item Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Add New Item</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g., Arduino Uno"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category (Major) *
                  </label>
                  <select
                    name="major"
                    value={formData.major}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    required
                  >
                    <option value="">Select Category</option>
                    {MAJORS.map((major) => (
                      <option key={major} value={major}>{major}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (EGP) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="500"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity in Stock *
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="10"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Brief description of the item..."
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Item Image (Optional)
                </label>
                
                <div className="flex items-start gap-4">
                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Upload Button */}
                  <label className="cursor-pointer">
                    <div className="px-6 py-3 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-200 transition flex items-center gap-2">
                      <FiImage className="text-xl" />
                      <span className="font-medium">
                        {imageFile ? 'Change Image' : 'Upload Image'}
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
                
                <p className="mt-2 text-sm text-gray-500">
                  JPG, PNG, or WEBP • Max 5MB • Recommended: 800x800px
                </p>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Adding Item...' : 'Add Item'}
              </button>
            </form>
          </div>
        )}

        {/* Items List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Your Items ({items.length})</h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading items...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <FiImage className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No items yet</p>
              <p className="text-gray-500">Add your first item to start selling!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition">
                  {/* Item Image */}
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                      <FiImage className="text-6xl text-gray-300" />
                    </div>
                  )}

                  {/* Item Details */}
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {item.description || 'No description'}
                    </p>
                    
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xl font-bold text-blue-600">
                        {item.price} EGP
                      </span>
                      <span className="text-sm text-gray-600">
                        Stock: {item.quantity}
                      </span>
                    </div>

                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                      {item.major}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageItems;
