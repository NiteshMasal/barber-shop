/**
 * MERGE SORT ALGORITHM
 *
 * Time Complexity: O(n log n) in all cases (best, average, worst)
 * Space Complexity: O(n) - requires additional space for merging
 *
 * Description:
 * Merge Sort is a Divide and Conquer algorithm that divides the input array into two halves,
 * recursively sorts them, and then merges the two sorted halves.
 *
 * Use Cases in Barber Booking System:
 * - Sorting appointments by date and time
 * - Sorting barbers by rating or experience
 * - Sorting services by price or popularity
 * - Organizing time slots in chronological order
 */

/**
 * Merges two sorted arrays into a single sorted array
 * @param {Array} left - First sorted array
 * @param {Array} right - Second sorted array
 * @param {Function} compareFn - Custom comparison function
 * @returns {Array} - Merged sorted array
 */
function merge(left, right, compareFn) {
  const result = [];
  let leftIndex = 0;
  let rightIndex = 0;

  // Compare elements from left and right arrays and add the smaller one
  while (leftIndex < left.length && rightIndex < right.length) {
    if (compareFn(left[leftIndex], right[rightIndex]) <= 0) {
      result.push(left[leftIndex]);
      leftIndex++;
    } else {
      result.push(right[rightIndex]);
      rightIndex++;
    }
  }

  // Add remaining elements from left array
  while (leftIndex < left.length) {
    result.push(left[leftIndex]);
    leftIndex++;
  }

  // Add remaining elements from right array
  while (rightIndex < right.length) {
    result.push(right[rightIndex]);
    rightIndex++;
  }

  return result;
}

/**
 * Performs merge sort on an array
 * @param {Array} array - Array to be sorted
 * @param {Function} compareFn - Custom comparison function (optional)
 * @returns {Array} - Sorted array
 */
function mergeSort(array, compareFn = (a, b) => a - b) {
  // Base case: array with 0 or 1 element is already sorted
  if (array.length <= 1) {
    return array;
  }

  // Divide: Split array into two halves
  const middle = Math.floor(array.length / 2);
  const left = array.slice(0, middle);
  const right = array.slice(middle);

  // Conquer: Recursively sort both halves
  const sortedLeft = mergeSort(left, compareFn);
  const sortedRight = mergeSort(right, compareFn);

  // Combine: Merge the sorted halves
  return merge(sortedLeft, sortedRight, compareFn);
}

/**
 * Sort appointments by date and time
 * @param {Array} appointments - Array of appointment objects
 * @returns {Array} - Sorted appointments
 */
function sortAppointmentsByDateTime(appointments) {
  return mergeSort(appointments, (a, b) => {
    const dateA = new Date(`${a.appointmentDate} ${a.startTime}`);
    const dateB = new Date(`${b.appointmentDate} ${b.startTime}`);
    return dateA - dateB;
  });
}

/**
 * Sort services by price
 * @param {Array} services - Array of service objects
 * @param {String} order - 'asc' for ascending, 'desc' for descending
 * @returns {Array} - Sorted services
 */
function sortServicesByPrice(services, order = "asc") {
  const sorted = mergeSort(services, (a, b) => a.price - b.price);
  return order === "desc" ? sorted.reverse() : sorted;
}

/**
 * Sort barbers by experience
 * @param {Array} barbers - Array of barber objects
 * @param {String} order - 'asc' for ascending, 'desc' for descending
 * @returns {Array} - Sorted barbers
 */
function sortBarbersByExperience(barbers, order = "desc") {
  const sorted = mergeSort(barbers, (a, b) => a.experience - b.experience);
  return order === "desc" ? sorted.reverse() : sorted;
}

/**
 * Sort time slots chronologically
 * @param {Array} slots - Array of time slot objects with startTime
 * @returns {Array} - Sorted time slots
 */
function sortTimeSlots(slots) {
  return mergeSort(slots, (a, b) => {
    const timeA = a.startTime.replace(":", "");
    const timeB = b.startTime.replace(":", "");
    return parseInt(timeA) - parseInt(timeB);
  });
}

/**
 * Sort barber shops by category rating (desc), then review count, then overall rating
 * @param {Array} shops - Array of shop objects with categoryRating and categoryReviewCount
 * @returns {Array} - Sorted shops
 */
function sortShopsByCategoryRating(shops) {
  return mergeSort(shops, (a, b) => {
    const ratingDiff = (b.categoryRating || 0) - (a.categoryRating || 0);
    if (ratingDiff !== 0) return ratingDiff;
    const countDiff =
      (b.categoryReviewCount || 0) - (a.categoryReviewCount || 0);
    if (countDiff !== 0) return countDiff;
    return (b.rating || 0) - (a.rating || 0);
  });
}

module.exports = {
  mergeSort,
  sortAppointmentsByDateTime,
  sortServicesByPrice,
  sortBarbersByExperience,
  sortTimeSlots,
  sortShopsByCategoryRating,
};
