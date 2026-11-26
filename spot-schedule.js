(function () {
    const dayMilliseconds = 86400000;

    function dateAt(startDate, dayIndex) {
        const start = Date.parse(`${startDate}T00:00:00Z`);
        if (!Number.isFinite(start) || !Number.isInteger(dayIndex)) throw new Error('Trip date is invalid.');
        return new Date(start + dayIndex * dayMilliseconds).toISOString().slice(0, 10);
    }

    function dayIndexOf(startDate, date) {
        const start = Date.parse(`${startDate}T00:00:00Z`);
        const target = Date.parse(`${date}T00:00:00Z`);
        if (!Number.isFinite(start) || !Number.isFinite(target) ||
            new Date(target).toISOString().slice(0, 10) !== date) {
            throw new Error('Enter a valid end date.');
        }
        return (target - start) / dayMilliseconds;
    }

    function endOffset(spot) {
        return Number.isSafeInteger(spot.endDayOffset) && spot.endDayOffset > 0 ? spot.endDayOffset : 0;
    }

    function validate(startDate, tripDays, dayIndex, startTime, endTime, overnight, endDate) {
        if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex >= tripDays) {
            throw new Error('Select a valid start day.');
        }
        if (!overnight) {
            if (startTime && endTime && endTime < startTime) {
                throw new Error('End time is before start time. Select Cross overnight for a later end date.');
            }
            return 0;
        }
        if (!startTime || !endTime || !endDate) throw new Error('Enter the start time, end date and end time for an overnight spot.');
        const endIndex = dayIndexOf(startDate, endDate);
        if (endIndex <= dayIndex) throw new Error('The end date must be after the start day.');
        if (endIndex >= tripDays) throw new Error('The end date must be within the trip. Extend the trip first.');
        return endIndex - dayIndex;
    }

    function spotsForDay(savedSpots, dayIndex) {
        const result = [];
        for (const [key, spots] of Object.entries(savedSpots)) {
            const startDay = Number(key);
            if (!Number.isInteger(startDay) || !Array.isArray(spots)) continue;
            for (const spot of spots) {
                const offset = endOffset(spot);
                if (dayIndex < startDay || dayIndex > startDay + offset) continue;
                result.push({
                    ...spot,
                    sourceDayIndex: startDay,
                    originalStartTime: spot.startTime,
                    startTime: dayIndex > startDay ? '00:00' : spot.startTime
                });
            }
        }
        return result;
    }

    function spansFit(savedSpots, tripDays) {
        return Object.entries(savedSpots).every(([day, spots]) =>
            !Array.isArray(spots) || spots.every(spot =>
                !endOffset(spot) || Number(day) + endOffset(spot) < tripDays));
    }

    function hasOvernightOnDay(savedSpots, dayIndex) {
        return spotsForDay(savedSpots, dayIndex).some(spot => endOffset(spot) > 0);
    }

    window.SpotSchedule = { dateAt, dayIndexOf, endOffset, validate, spotsForDay, spansFit, hasOvernightOnDay };
}());
