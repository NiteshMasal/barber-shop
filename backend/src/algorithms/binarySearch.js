/**
 * BINARY SEARCH ALGORITHM
 * 
 * Time Complexity: O(log n) - Logarithmic time
 * Space Complexity: O(1) - Constant space (iterative version)
 * 
 * Description:
 * Binary Search is an efficient algorithm for finding an item from a sorted list of items.
 * It works by repeatedly dividing the search interval in half. If the value of the search
 * key is less than the item in the middle of the interval, narrow the interval to the lower half.
 * Otherwise, narrow it to the upper half. Continue until the value is found or the interval is empty.
 * 
 * IMPORTANT: Binary Search requires the array to be SORTED first.
 * 
 * Use Cases in Barber Booking System:
 * - Finding specific appointment by date/time in sorted list
 * - Searching for available time slot in ordered schedule
 * - Finding barber by rating in sorted list
 * - Locating service by price in sorted catalog
 * - Quickly checking if a specific time slot exists
 */

/**
 * Performs binary search on a sorted array (Iterative approach)
 * @param {Array} sortedArray - Sorted array to search in
 * @param {*} target - Value to search for
 * @param {Function} compareFn - Custom comparison function (optional)
 * @returns {Number} - Index of target element, or -1 if not found
 */
function binarySearch(sortedArray, target, compareFn = (a, b) => a - b) {
  let left = 0;
  let right = sortedArray.length - 1;

  while (left <= right) {
    // Calculate middle index (avoiding overflow)
    const middle = Math.floor(left + (right - left) / 2);
    const comparison = compareFn(sortedArray[middle], target);

    // Check if target is at middle
    if (comparison === 0) {
      return middle;
    }

    // If target is greater, ignore left half
    if (comparison < 0) {
      left = middle + 1;
    }
    // If target is smaller, ignore right half
    else {
      right = middle - 1;
    }
  }

  // Target not found
  return -1;
}

/**
 * Performs binary search recursively
 * @param {Array} sortedArray - Sorted array to search in
 * @param {*} target - Value to search for
 * @param {Number} left - Left boundary (default: 0)
 * @param {Number} right - Right boundary (default: array.length - 1)
 * @param {Function} compareFn - Custom comparison function
 * @returns {Number} - Index of target element, or -1 if not found
 */
function binarySearchRecursive(
  sortedArray,
  target,
  left = 0,
  right = sortedArray.length - 1,
  compareFn = (a, b) => a - b
) {
  // Base case: element not found
  if (left > right) {
    return -1;
  }

  const middle = Math.floor(left + (right - left) / 2);
  const comparison = compareFn(sortedArray[middle], target);

  // Element found
  if (comparison === 0) {
    return middle;
  }

  // Search in right half
  if (comparison < 0) {
    return binarySearchRecursive(
      sortedArray,
      target,
      middle + 1,
      right,
      compareFn
    );
  }

  // Search in left half
  return binarySearchRecursive(sortedArray, target, left, middle - 1, compareFn);
}

/**
 * Find appointment by date and time using binary search
 * Assumes appointments array is sorted by date and time
 * @param {Array} sortedAppointments - Sorted array of appointments
 * @param {String} date - Date to search for
 * @param {String} time - Time to search for
 * @returns {Number} - Index of appointment or -1 if not found
 */
function findAppointmentByDateTime(sortedAppointments, date, time) {
  const targetDateTime = new Date(`${date} ${time}`).getTime();

  return binarySearch(sortedAppointments, targetDateTime, (appointment, target) => {
    const appointmentTime = new Date(
      `${appointment.appointmentDate} ${appointment.startTime}`
    ).getTime();
    return appointmentTime - target;
  });
}

/**
 * Find service by price using binary search
 * Assumes services array is sorted by price
 * @param {Array} sortedServices - Sorted array of services
 * @param {Number} targetPrice - Price to search for
 * @returns {Number} - Index of service or -1 if not found
 */
function findServiceByPrice(sortedServices, targetPrice) {
  return binarySearch(sortedServices, targetPrice, (service, price) => {
    return service.price - price;
  });
}

/**
 * Find if a time slot is available using binary search
 * @param {Array} sortedTimeSlots - Sorted array of available time slots
 * @param {String} targetTime - Time to search for (format: "HH:MM")
 * @returns {Boolean} - True if time slot is available, false otherwise
 */
function isTimeSlotAvailable(sortedTimeSlots, targetTime) {
  const index = binarySearch(sortedTimeSlots, targetTime, (slot, time) => {
    return slot.startTime.localeCompare(time);
  });
  return index !== -1;
}

/**
 * Find barber by experience level using binary search
 * Assumes barbers array is sorted by experience
 * @param {Array} sortedBarbers - Sorted array of barbers
 * @param {Number} targetExperience - Experience level to search for
 * @returns {Number} - Index of barber or -1 if not found
 */
function findBarberByExperience(sortedBarbers, targetExperience) {
  return binarySearch(sortedBarbers, targetExperience, (barber, exp) => {
    return barber.experience - exp;
  });
}

/**
 * Find the closest available time slot to a target time
 * @param {Array} sortedTimeSlots - Sorted array of available time slots
 * @param {String} targetTime - Desired time (format: "HH:MM")
 * @returns {Object|null} - Closest available time slot or null if none available
 */
function findClosestTimeSlot(sortedTimeSlots, targetTime) {
  if (sortedTimeSlots.length === 0) return null;

  let left = 0;
  let right = sortedTimeSlots.length - 1;
  let closestIndex = 0;
  let minDiff = Math.abs(
    parseInt(sortedTimeSlots[0].startTime.replace(':', '')) -
      parseInt(targetTime.replace(':', ''))
  );

  while (left <= right) {
    const middle = Math.floor(left + (right - left) / 2);
    const middleTime = parseInt(sortedTimeSlots[middle].startTime.replace(':', ''));
    const targetTimeNum = parseInt(targetTime.replace(':', ''));
    const diff = Math.abs(middleTime - targetTimeNum);

    if (diff < minDiff) {
      minDiff = diff;
      closestIndex = middle;
    }

    if (middleTime === targetTimeNum) {
      return sortedTimeSlots[middle];
    } else if (middleTime < targetTimeNum) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }

  return sortedTimeSlots[closestIndex];
}

module.exports = {
  binarySearch,
  binarySearchRecursive,
  findAppointmentByDateTime,
  findServiceByPrice,
  isTimeSlotAvailable,
  findBarberByExperience,
  findClosestTimeSlot,
};
