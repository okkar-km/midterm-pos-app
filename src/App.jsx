import { useState } from "react";
import { products as initialProducts, categories } from "./assets/data";
import {
  Cable,
  Headphones,
  Laptop,
  Mouse,
  Settings,
  TabletSmartphone,
} from "lucide-react";

// Category Icon component mapping
function CategoryIcon({ category }) {
  if (!category) return <Settings className="h-5 w-5 text-blue-600" />;
  switch (category.icon) {
    case "mouse":
      return <Mouse className="h-5 w-5 text-blue-600" />;
    case "laptop":
      return <Laptop className="h-5 w-5 text-blue-600" />;
    case "tablet-smartphone":
      return <TabletSmartphone className="h-5 w-5 text-blue-600" />;
    case "headphones":
      return <Headphones className="h-5 w-5 text-blue-600" />;
    case "cable":
      return <Cable className="h-5 w-5 text-blue-600" />;
    default:
      return <Settings className="h-5 w-5 text-blue-600" />;
  }
}

export default function App() {
  // 1. Local products state to manage stock deductions
  const [productList, setProductList] = useState(initialProducts);

  // 2. Control selection states
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [amount, setAmount] = useState(0);

  // 3. Purchase cart and error message state
  const [purchaseList, setPurchaseList] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  // Filter products using the correct key `p.category`
  const filteredProducts =
    selectedCategory === "All"
      ? productList
      : productList.filter(
          (p) => String(p.category) === String(selectedCategory)
        );

  // Find currently selected product
  const selectedProduct = productList.find(
    (p) => String(p.id) === String(selectedProductId)
  );

  // Handle category dropdown change
  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setSelectedProductId(""); // Reset product selection
    setAmount(0); // Reset amount
    setErrorMsg("");
  };

  // Handle product dropdown change
  const handleProductChange = (e) => {
    setSelectedProductId(e.target.value);
    setAmount(0);
    setErrorMsg("");
  };

  // Handle purchase amount change
  const handleAmountChange = (e) => {
    // setAmount(Number(e.target.value));
    const value = e.target.value;
    setAmount(value === "" ? "" : Number(value));
    setErrorMsg("");
  };

  // Convert amount to numeric value safely
  const numericAmount = Number(amount);

  // Handle Add Item button click
  const handleAddItem = () => {
    if (!selectedProduct || numericAmount <= 0) return;

    // Check inventory using `selectedProduct.inventory`
    if (numericAmount > selectedProduct.inventory) {
      setErrorMsg(`Not enough item, only ${selectedProduct.inventory} left`);
      return;
    }

    setErrorMsg("");

    // Subtotal: sellPrice after discount * amount
    const discountedPrice =
      selectedProduct.sellPrice * (1 - selectedProduct.discount / 100);

    // Check if item already exists in cart
    const existingIndex = purchaseList.findIndex(
      (item) => item.id === selectedProduct.id
    );

    if (existingIndex !== -1) {
      // MERGE amount for existing item
      const updatedList = [...purchaseList];
      const existingItem = updatedList[existingIndex];
      const newAmount = existingItem.purchaseAmount + numericAmount;
      const newSubtotal = discountedPrice * newAmount;

      updatedList[existingIndex] = {
        ...existingItem,
        purchaseAmount: newAmount,
        subtotalPrice: newSubtotal,
      };
      setPurchaseList(updatedList);
    } else {
      // ADD NEW purchase row
      const subtotal = discountedPrice * numericAmount;
      setPurchaseList([
        ...purchaseList,
        {
          id: selectedProduct.id,
          title: selectedProduct.title,
          category: selectedProduct.category,
          sellPrice: selectedProduct.sellPrice,
          discount: selectedProduct.discount,
          purchaseAmount: numericAmount,
          subtotalPrice: subtotal,
        },
      ]);
    }

    // Deduct stock from inventory
    setProductList(
      productList.map((p) =>
        p.id === selectedProduct.id
          ? { ...p, inventory: p.inventory - numericAmount }
          : p
      )
    );

    // Reset controls
    setSelectedProductId("");
    setAmount(0);
  };

  // Calculate Grand Total
  const grandTotal = purchaseList.reduce(
    (sum, item) => sum + item.subtotalPrice,
    0
  );

  // Disable logic helpers
  const isProductSelected = selectedProductId !== "";
  const isAddDisabled = !isProductSelected || numericAmount <= 0;

  return (
    <div className="p-8 max-w-5xl mx-auto font-sans">
      <div className="border border-gray-300 rounded-lg p-6 shadow-sm bg-white space-y-4">
        
        {/* Category Selection Dropdown */}
        <div className="flex items-center gap-4">
          <label className="w-36 font-medium text-gray-700">Select Category:</label>
          <select
            className="border border-black rounded px-3 py-1 bg-white focus:outline-none"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="All">All</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.title}
              </option>
            ))}
          </select>
        </div>

        {/* Product Selection, Amount Input, & Add Button */}
        <div className="flex items-center gap-4 flex-wrap">
          <label className="w-36 font-medium text-gray-700">Select Product:</label>
          <select
            className="border border-black rounded px-3 py-1 bg-white focus:outline-none"
            value={selectedProductId}
            onChange={handleProductChange}
          >
            <option value="">Please Select An Item</option>
            {filteredProducts.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.title}
              </option>
            ))}
          </select>

          <label className="font-medium text-gray-700 ml-4">Amount:</label>
          <input
            type="number"
            className={`border border-black rounded px-2 py-1 w-20 ${
              !isProductSelected ? "bg-slate-300 text-gray-600" : "bg-white"
            }`}
            disabled={!isProductSelected}
            value={amount}
            onChange={handleAmountChange}
          />

          <button
            className={`px-4 py-1.5 rounded font-medium text-white transition-colors ${
              isAddDisabled
                ? "bg-slate-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
            disabled={isAddDisabled}
            onClick={handleAddItem}
          >
            Add Item
          </button>

          {/* Error Message Display */}
          {errorMsg && (
            <span className="text-red-500 font-medium">{errorMsg}</span>
          )}
        </div>

        <hr className="my-4 border-gray-300" />

        {/* Purchase List Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-black text-left">
            <thead>
              <tr className="bg-gray-100 border-b border-black">
                <th className="border border-black px-3 py-1 font-bold">#</th>
                <th className="border border-black px-3 py-1 font-bold">ID</th>
                <th className="border border-black px-3 py-1 font-bold">Item</th>
                <th className="border border-black px-3 py-1 font-bold">Category</th>
                <th className="border border-black px-3 py-1 font-bold">Price</th>
                <th className="border border-black px-3 py-1 font-bold">Discount</th>
                <th className="border border-black px-3 py-1 font-bold">Amount</th>
                <th className="border border-black px-3 py-1 font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              {purchaseList.map((item, index) => {
                const categoryObj = categories.find(
                  (c) => String(c.id) === String(item.category)
                );
                return (
                  <tr key={item.id} className="border-b border-black">
                    <td className="border border-black px-3 py-1">{index}</td>
                    <td className="border border-black px-3 py-1">{item.id}</td>
                    <td className="border border-black px-3 py-1">{item.title}</td>
                    <td className="border border-black px-3 py-1">
                      <CategoryIcon category={categoryObj} />
                    </td>
                    <td className="border border-black px-3 py-1">{item.sellPrice}</td>
                    <td className="border border-black px-3 py-1">{item.discount}%</td>
                    <td className="border border-black px-3 py-1">{item.purchaseAmount}</td>
                    <td className="border border-black px-3 py-1">{item.subtotalPrice}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Grand Total */}
        <div className="pt-2">
          <p className="font-bold text-lg">Total: {grandTotal}</p>
        </div>

      </div>
    </div>
  );
}