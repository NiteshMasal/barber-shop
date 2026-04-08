# Algorithms Implementation

This folder contains two important algorithms implemented for the Barber Booking System project.

## 📁 Files

1. **mergeSort.js** - Merge Sort algorithm implementation
2. **binarySearch.js** - Binary Search algorithm implementation
3. **algorithmExamples.js** - Demonstration file with practical examples
4. **README.md** - This file

## 🚀 Quick Start

### Running the Examples

To see the algorithms in action with practical examples:

```bash
cd backend
node src/algorithms/algorithmExamples.js
```

This will demonstrate:

- How Merge Sort organizes appointments, services, barbers, and time slots
- How Binary Search finds available slots and services efficiently
- Performance comparison between different search algorithms
- Real-world use cases from the booking system

### Using in Your Code

```javascript
// Import Merge Sort functions
const {
  sortAppointmentsByDateTime,
  sortServicesByPrice,
  sortBarbersByExperience,
  sortTimeSlots,
  sortShopsByCategoryRating,
} = require("./algorithms/mergeSort");

// Import Binary Search functions
const {
  binarySearch,
  isTimeSlotAvailable,
  findClosestTimeSlot,
  findServiceByPrice,
} = require("./algorithms/binarySearch");

// Example: Sort appointments
const sortedAppointments = sortAppointmentsByDateTime(appointments);

// Example: Find if slot is available
const isAvailable = isTimeSlotAvailable(sortedSlots, "14:30");
```

## 📚 Algorithm Details

### 1. Merge Sort

**Time Complexity:** O(n log n)
**Space Complexity:** O(n)

**Functions:**

- `mergeSort(array, compareFn)` - Generic merge sort
- `sortAppointmentsByDateTime(appointments)` - Sort appointments chronologically
- `sortServicesByPrice(services, order)` - Sort services by price
- `sortBarbersByExperience(barbers, order)` - Sort barbers by experience
- `sortTimeSlots(slots)` - Sort time slots chronologically
- `sortShopsByCategoryRating(shops)` - Sort shops by category rating

### 2. Binary Search

**Time Complexity:** O(log n)
**Space Complexity:** O(1)

**Functions:**

- `binarySearch(sortedArray, target, compareFn)` - Generic binary search (iterative)
- `binarySearchRecursive(...)` - Recursive implementation
- `isTimeSlotAvailable(sortedTimeSlots, targetTime)` - Check slot availability
- `findClosestTimeSlot(sortedTimeSlots, targetTime)` - Find nearest available slot
- `findServiceByPrice(sortedServices, targetPrice)` - Find service by price
- `findBarberByExperience(sortedBarbers, targetExp)` - Find barber by experience

## 🔄 Integration with Project

These algorithms are integrated into the appointment controller:

**File:** `/backend/src/controllers/appointmentController.js`

**Endpoints:**

- `GET /api/appointments/slots` - Returns sorted time slots (Merge Sort)
- `GET /api/appointments/customer/my-appointments` - Returns sorted appointments (Merge Sort)
- `GET /api/appointments/shop/:barberShopId` - Returns sorted shop appointments (Merge Sort)
- `GET /api/appointments/find-closest-slot` - Finds closest slot (Binary Search)
- `GET /api/barber-shops?category=Haircut` - Ranks shops by category rating (Merge Sort)

## 📊 Performance Benefits

### For Small Datasets (100 items)

- Merge Sort vs Bubble Sort: **100x faster**
- Binary Search vs Linear Search: **7x faster**

### For Medium Datasets (1,000 items)

- Merge Sort: ~10,000 operations vs 1,000,000 (Bubble Sort)
- Binary Search: ~10 comparisons vs ~500 (Linear Search)

### For Large Datasets (100,000 items)

- Binary Search: ~17 comparisons vs ~50,000 (Linear Search)
- **2,941x faster!**

## 🎓 College Project Notes

These algorithms satisfy the requirement for demonstrating:

1. **Divide and Conquer** strategy (Merge Sort)
2. **Efficient Searching** techniques (Binary Search)
3. **Time Complexity** analysis
4. **Real-world application** of algorithms
5. **Performance optimization**

### Why These Algorithms?

**Merge Sort:**

- ✅ Consistent O(n log n) performance (no worst-case scenarios)
- ✅ Stable sort (maintains order of equal elements)
- ✅ Better than Quick Sort for stability
- ✅ Better than Bubble/Insertion Sort for large datasets

**Binary Search:**

- ✅ O(log n) vs O(n) for linear search
- ✅ Scales exceptionally well
- ✅ Can find closest matches, not just exact ones
- ✅ Memory efficient (no extra data structures)

## 📖 Documentation

For detailed documentation, comparison with other algorithms, and use cases:

**See:** `/ALGORITHMS_DOCUMENTATION.md` (in project root)

## ✅ Testing

Test the algorithms:

```bash
# Run examples
node src/algorithms/algorithmExamples.js

# Test with actual server
npm start

# Test endpoints:
# GET http://localhost:5000/api/appointments/slots?barberId=xxx&appointmentDate=2026-02-15
# GET http://localhost:5000/api/appointments/find-closest-slot?barberId=xxx&appointmentDate=2026-02-15&desiredTime=14:30
```

## 🤝 Contributing

If you need to add more algorithms or modify existing ones:

1. Keep the same documentation style
2. Include time/space complexity in comments
3. Add practical examples in `algorithmExamples.js`
4. Update this README

## 📝 License

Part of the Barber Booking System college project.
