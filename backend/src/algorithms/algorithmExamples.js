/**
 * ALGORITHM DEMONSTRATION FILE
 * 
 * This file contains practical examples demonstrating how the Merge Sort
 * and Binary Search algorithms work with real data from the barber booking system.
 * 
 * Run this file to see the algorithms in action:
 * node backend/src/algorithms/algorithmExamples.js
 */

const {
  mergeSort,
  sortAppointmentsByDateTime,
  sortServicesByPrice,
  sortBarbersByExperience,
  sortTimeSlots,
} = require("./mergeSort");

const {
  binarySearch,
  binarySearchRecursive,
  findServiceByPrice,
  isTimeSlotAvailable,
  findBarberByExperience,
  findClosestTimeSlot,
} = require("./binarySearch");

// ============================================
// EXAMPLE 1: MERGE SORT - Sorting Numbers
// ============================================
console.log("=".repeat(60));
console.log("EXAMPLE 1: MERGE SORT - Sorting Numbers");
console.log("=".repeat(60));

const unsortedNumbers = [38, 27, 43, 3, 9, 82, 10];
console.log("\nUnsorted Array:", unsortedNumbers);

const sortedNumbers = mergeSort([...unsortedNumbers]);
console.log("Sorted Array (Merge Sort):", sortedNumbers);
console.log("\n✓ Time Complexity: O(n log n)");
console.log("✓ Space Complexity: O(n)");

// ============================================
// EXAMPLE 2: MERGE SORT - Sorting Appointments
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 2: MERGE SORT - Sorting Appointments by Date/Time");
console.log("=".repeat(60));

const sampleAppointments = [
  {
    id: 1,
    appointmentDate: "2026-02-15",
    startTime: "14:30",
    customerName: "John Doe",
  },
  {
    id: 2,
    appointmentDate: "2026-02-13",
    startTime: "10:00",
    customerName: "Jane Smith",
  },
  {
    id: 3,
    appointmentDate: "2026-02-15",
    startTime: "09:00",
    customerName: "Bob Johnson",
  },
  {
    id: 4,
    appointmentDate: "2026-02-14",
    startTime: "16:00",
    customerName: "Alice Williams",
  },
];

console.log("\nUnsorted Appointments:");
sampleAppointments.forEach((apt) => {
  console.log(`  - ${apt.appointmentDate} ${apt.startTime} | ${apt.customerName}`);
});

const sortedAppointments = sortAppointmentsByDateTime([...sampleAppointments]);

console.log("\nSorted Appointments (by Date & Time):");
sortedAppointments.forEach((apt) => {
  console.log(`  - ${apt.appointmentDate} ${apt.startTime} | ${apt.customerName}`);
});

console.log("\n✓ Appointments now displayed in chronological order!");
console.log("✓ Perfect for customer dashboards and shop management");

// ============================================
// EXAMPLE 3: MERGE SORT - Sorting Services by Price
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 3: MERGE SORT - Sorting Services by Price");
console.log("=".repeat(60));

const sampleServices = [
  { name: "Premium Haircut", price: 500, duration: 45 },
  { name: "Basic Haircut", price: 200, duration: 30 },
  { name: "Beard Trim", price: 150, duration: 20 },
  { name: "Hair Coloring", price: 1500, duration: 90 },
  { name: "Shave", price: 100, duration: 15 },
];

console.log("\nUnsorted Services:");
sampleServices.forEach((service) => {
  console.log(`  - ${service.name}: ₹${service.price} (${service.duration} min)`);
});

const sortedServicesAsc = sortServicesByPrice([...sampleServices], "asc");

console.log("\nSorted Services (Low to High Price):");
sortedServicesAsc.forEach((service) => {
  console.log(`  - ${service.name}: ₹${service.price} (${service.duration} min)`);
});

console.log("\n✓ Helps customers find affordable services easily!");

// ============================================
// EXAMPLE 4: MERGE SORT - Sorting Barbers by Experience
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 4: MERGE SORT - Sorting Barbers by Experience");
console.log("=".repeat(60));

const sampleBarbers = [
  { name: "Ramesh Kumar", experience: 3, specialization: ["Haircut", "Shave"] },
  { name: "Suresh Sharma", experience: 10, specialization: ["All Services"] },
  { name: "Mahesh Patel", experience: 1, specialization: ["Basic Cuts"] },
  { name: "Rajesh Singh", experience: 7, specialization: ["Premium Cuts"] },
];

console.log("\nUnsorted Barbers:");
sampleBarbers.forEach((barber) => {
  console.log(`  - ${barber.name}: ${barber.experience} years experience`);
});

const sortedBarbersDesc = sortBarbersByExperience([...sampleBarbers], "desc");

console.log("\nSorted Barbers (Most Experienced First):");
sortedBarbersDesc.forEach((barber, index) => {
  console.log(
    `  ${index + 1}. ${barber.name}: ${barber.experience} years experience`
  );
});

console.log("\n✓ Show most experienced barbers first to customers!");

// ============================================
// EXAMPLE 5: MERGE SORT - Sorting Time Slots
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 5: MERGE SORT - Sorting Time Slots");
console.log("=".repeat(60));

const sampleTimeSlots = [
  { startTime: "14:30", endTime: "15:00" },
  { startTime: "09:00", endTime: "09:30" },
  { startTime: "16:00", endTime: "16:30" },
  { startTime: "11:30", endTime: "12:00" },
  { startTime: "10:00", endTime: "10:30" },
];

console.log("\nUnsorted Time Slots:");
sampleTimeSlots.forEach((slot) => {
  console.log(`  - ${slot.startTime} - ${slot.endTime}`);
});

const sortedSlots = sortTimeSlots([...sampleTimeSlots]);

console.log("\nSorted Time Slots:");
sortedSlots.forEach((slot) => {
  console.log(`  - ${slot.startTime} - ${slot.endTime}`);
});

console.log("\n✓ Time slots now in chronological order for easy selection!");

// ============================================
// EXAMPLE 6: BINARY SEARCH - Searching Numbers
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 6: BINARY SEARCH - Searching Numbers");
console.log("=".repeat(60));

const sortedNumberArray = [3, 9, 10, 27, 38, 43, 82];
const searchTarget = 27;

console.log("\nSorted Array:", sortedNumberArray);
console.log(`Searching for: ${searchTarget}`);

const foundIndex = binarySearch(sortedNumberArray, searchTarget);

if (foundIndex !== -1) {
  console.log(`\n✓ Found ${searchTarget} at index ${foundIndex}!`);
} else {
  console.log(`\n✗ ${searchTarget} not found in the array.`);
}

console.log("\n✓ Time Complexity: O(log n) - Much faster than O(n) linear search!");
console.log(
  `✓ For array of 1000 elements: Binary Search ~10 comparisons vs Linear ~500!`
);

// ============================================
// EXAMPLE 7: BINARY SEARCH - Finding Time Slot
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 7: BINARY SEARCH - Checking Time Slot Availability");
console.log("=".repeat(60));

const availableSlots = [
  { startTime: "09:00", endTime: "09:30" },
  { startTime: "10:00", endTime: "10:30" },
  { startTime: "11:30", endTime: "12:00" },
  { startTime: "14:30", endTime: "15:00" },
  { startTime: "16:00", endTime: "16:30" },
];

console.log("\nAvailable Time Slots:");
availableSlots.forEach((slot) => {
  console.log(`  - ${slot.startTime} - ${slot.endTime}`);
});

const desiredTime1 = "14:30";
const desiredTime2 = "13:00";

console.log(`\nChecking if ${desiredTime1} is available...`);
const isAvailable1 = isTimeSlotAvailable(availableSlots, desiredTime1);
console.log(
  isAvailable1 ? `✓ ${desiredTime1} is AVAILABLE!` : `✗ ${desiredTime1} is NOT available.`
);

console.log(`\nChecking if ${desiredTime2} is available...`);
const isAvailable2 = isTimeSlotAvailable(availableSlots, desiredTime2);
console.log(
  isAvailable2 ? `✓ ${desiredTime2} is AVAILABLE!` : `✗ ${desiredTime2} is NOT available.`
);

// ============================================
// EXAMPLE 8: BINARY SEARCH - Finding Closest Time Slot
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 8: BINARY SEARCH - Finding Closest Available Slot");
console.log("=".repeat(60));

const requestedTime = "13:00";
console.log(`\nCustomer wants to book at: ${requestedTime}`);

const closestSlot = findClosestTimeSlot(availableSlots, requestedTime);

if (closestSlot) {
  console.log(
    `\n✓ Closest available slot: ${closestSlot.startTime} - ${closestSlot.endTime}`
  );
  console.log(
    `  Suggestion: "${requestedTime} is not available, but ${closestSlot.startTime} is!"`
  );
} else {
  console.log("\n✗ No slots available.");
}

console.log("\n✓ Binary Search finds closest match in O(log n) time!");
console.log("✓ Provides better user experience with alternative suggestions!");

// ============================================
// EXAMPLE 9: BINARY SEARCH - Finding Service by Price
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 9: BINARY SEARCH - Finding Service by Price");
console.log("=".repeat(60));

// First sort services by price (required for binary search)
const servicesSortedByPrice = sortServicesByPrice([...sampleServices], "asc");

console.log("\nServices Sorted by Price:");
servicesSortedByPrice.forEach((service) => {
  console.log(`  - ${service.name}: ₹${service.price}`);
});

const targetPrice = 500;
console.log(`\nSearching for service with price ₹${targetPrice}...`);

const serviceIndex = findServiceByPrice(servicesSortedByPrice, targetPrice);

if (serviceIndex !== -1) {
  const foundService = servicesSortedByPrice[serviceIndex];
  console.log(`\n✓ Found: ${foundService.name} at ₹${foundService.price}`);
} else {
  console.log(`\n✗ No service found at exactly ₹${targetPrice}`);
}

// ============================================
// EXAMPLE 10: COMPARISON - Linear vs Binary Search
// ============================================
console.log("\n" + "=".repeat(60));
console.log("EXAMPLE 10: PERFORMANCE COMPARISON - Linear vs Binary Search");
console.log("=".repeat(60));

function linearSearch(array, target) {
  let comparisons = 0;
  for (let i = 0; i < array.length; i++) {
    comparisons++;
    if (array[i] === target) {
      return { index: i, comparisons };
    }
  }
  return { index: -1, comparisons };
}

function binarySearchWithCount(array, target) {
  let left = 0;
  let right = array.length - 1;
  let comparisons = 0;

  while (left <= right) {
    comparisons++;
    const middle = Math.floor(left + (right - left) / 2);

    if (array[middle] === target) {
      return { index: middle, comparisons };
    }

    if (array[middle] < target) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }

  return { index: -1, comparisons };
}

const largeArray = [];
for (let i = 1; i <= 1000; i++) {
  largeArray.push(i);
}

const searchValue = 857;

console.log(`\nSearching for ${searchValue} in array of ${largeArray.length} elements:\n`);

const linearResult = linearSearch(largeArray, searchValue);
console.log(`Linear Search:`);
console.log(`  - Found at index: ${linearResult.index}`);
console.log(`  - Comparisons made: ${linearResult.comparisons}`);
console.log(`  - Time Complexity: O(n)`);

const binaryResult = binarySearchWithCount(largeArray, searchValue);
console.log(`\nBinary Search:`);
console.log(`  - Found at index: ${binaryResult.index}`);
console.log(`  - Comparisons made: ${binaryResult.comparisons}`);
console.log(`  - Time Complexity: O(log n)`);

const speedup = (linearResult.comparisons / binaryResult.comparisons).toFixed(2);
console.log(`\n✓ Binary Search is ${speedup}x FASTER than Linear Search!`);
console.log(`✓ Difference increases with larger datasets!`);

// ============================================
// SUMMARY
// ============================================
console.log("\n" + "=".repeat(60));
console.log("SUMMARY: WHY THESE ALGORITHMS MATTER");
console.log("=".repeat(60));

console.log(`
1. MERGE SORT (O(n log n)):
   ✓ Efficiently sorts appointments, services, barbers, time slots
   ✓ Stable sort - maintains order of equal elements
   ✓ Consistent performance - no worst-case O(n²) like Bubble/Quick Sort
   ✓ Essential for displaying organized data to users

2. BINARY SEARCH (O(log n)):
   ✓ Lightning-fast searches in sorted data
   ✓ Find exact time slots or closest alternatives
   ✓ Scales excellently - 1000x faster for large datasets
   ✓ Improves user experience with instant search results

3. REAL-WORLD IMPACT:
   ✓ Shop with 1000 appointments: Sort in ~13,000 operations vs 1,000,000
   ✓ Finding slot in 200 options: ~8 comparisons vs ~100
   ✓ Faster load times = Better user experience
   ✓ Efficient server resource usage = Lower costs

These algorithms make the Barber Booking System fast, scalable, and efficient!
`);

console.log("=".repeat(60));
console.log("END OF ALGORITHM DEMONSTRATION");
console.log("=".repeat(60));
