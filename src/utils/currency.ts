/**
 * Format paise (integer) to Indian Rupee (₹) string with Indian digit grouping
 * Example: 12499900 -> ₹1,24,999
 */
export function formatINR(paise: number, showPaiseIfAny = false): string {
  if (paise === null || paise === undefined || isNaN(paise)) return '₹0';
  const rupees = paise / 100;
  const hasDecimals = paise % 100 !== 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showPaiseIfAny && hasDecimals ? 2 : 0,
    maximumFractionDigits: showPaiseIfAny && hasDecimals ? 2 : 0,
  }).format(rupees);
}

/**
 * Convert paise (integer) into Indian Rupee words
 * Example: 149900 -> "Rupees One Thousand Four Hundred Ninety-Nine Only"
 */
export function numberToINRWords(paise: number): string {
  if (!paise || paise <= 0) return 'Rupees Zero Only';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
  ];

  function convertTwoDigits(n: number): string {
    if (n < 20) return ones[n];
    const unit = n % 10;
    const ten = Math.floor(n / 10);
    return tens[ten] + (unit ? ' ' + ones[unit] : '');
  }

  function convertThreeDigits(n: number): string {
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    let res = '';
    if (hundred > 0) {
      res += ones[hundred] + ' Hundred';
      if (rest > 0) res += ' ';
    }
    if (rest > 0) {
      res += convertTwoDigits(rest);
    }
    return res;
  }

  const rupees = Math.floor(paise / 100);
  const remainingPaise = paise % 100;

  if (rupees === 0 && remainingPaise > 0) {
    return `${convertTwoDigits(remainingPaise)} Paise Only`;
  }

  let words = '';
  let rem = rupees;

  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  if (crore > 0) {
    words += convertTwoDigits(crore) + ' Crore ';
  }

  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  if (lakh > 0) {
    words += convertTwoDigits(lakh) + ' Lakh ';
  }

  const thousand = Math.floor(rem / 1000);
  rem %= 1000;
  if (thousand > 0) {
    words += convertTwoDigits(thousand) + ' Thousand ';
  }

  if (rem > 0) {
    words += convertThreeDigits(rem) + ' ';
  }

  words = 'Rupees ' + words.trim();

  if (remainingPaise > 0) {
    words += ' and ' + convertTwoDigits(remainingPaise) + ' Paise';
  }

  return words + ' Only';
}

/**
 * Calculate GST breakdown from gross price inclusive of GST
 * Formula: Taxable Amount = Gross Amount / (1 + GST_Rate / 100)
 */
export function getGSTBreakdownFromGross(grossPaise: number, gstRate: number = 18, isInterState: boolean = false) {
  const taxableAmountPaise = Math.round(grossPaise / (1 + gstRate / 100));
  const totalGstPaise = grossPaise - taxableAmountPaise;

  if (isInterState) {
    return {
      taxableAmountPaise,
      gstRate,
      cgstPaise: 0,
      sgstPaise: 0,
      igstPaise: totalGstPaise,
      totalGstPaise,
      isInterState: true,
    };
  }

  const halfGst = Math.round(totalGstPaise / 2);
  return {
    taxableAmountPaise,
    gstRate,
    cgstPaise: halfGst,
    sgstPaise: totalGstPaise - halfGst,
    igstPaise: 0,
    totalGstPaise,
    isInterState: false,
  };
}

/**
 * Common Indian pincode delivery estimator
 */
export interface PincodeDeliveryInfo {
  pincode: string;
  city: string;
  state: string;
  deliveryDays: number;
  codAvailable: boolean;
  standardChargePaise: number;
  estimatedDateText: string;
}

const PINCODE_MAP: Record<string, { city: string; state: string; days: number }> = {
  '110001': { city: 'New Delhi', state: 'Delhi', days: 2 },
  '400001': { city: 'Mumbai', state: 'Maharashtra', days: 2 },
  '560001': { city: 'Bengaluru', state: 'Karnataka', days: 1 },
  '600001': { city: 'Chennai', state: 'Tamil Nadu', days: 2 },
  '700001': { city: 'Kolkata', state: 'West Bengal', days: 3 },
  '500001': { city: 'Hyderabad', state: 'Telangana', days: 2 },
  '380001': { city: 'Ahmedabad', state: 'Gujarat', days: 2 },
  '302001': { city: 'Jaipur', state: 'Rajasthan', days: 3 },
  '682001': { city: 'Kochi', state: 'Kerala', days: 3 },
  '226001': { city: 'Lucknow', state: 'Uttar Pradesh', days: 3 },
  '411001': { city: 'Pune', state: 'Maharashtra', days: 2 },
};

export function estimateDeliveryForPincode(pincode: string): PincodeDeliveryInfo {
  const cleanPin = (pincode || '').trim();
  const matched = PINCODE_MAP[cleanPin];

  let city = 'Metro City';
  let state = 'India';
  let days = 3;

  if (matched) {
    city = matched.city;
    state = matched.state;
    days = matched.days;
  } else if (/^[1-9][0-9]{5}$/.test(cleanPin)) {
    const firstDigit = cleanPin[0];
    const regionNames: Record<string, string> = {
      '1': 'Delhi / Haryana / Punjab',
      '2': 'UP / Uttarakhand',
      '3': 'Rajasthan / Gujarat',
      '4': 'Maharashtra / Goa / MP',
      '5': 'Andhra / Telangana / Karnataka',
      '6': 'Tamil Nadu / Kerala',
      '7': 'West Bengal / Odisha / North East',
      '8': 'Bihar / Jharkhand',
    };
    state = regionNames[firstDigit] || 'Domestic India';
    city = `Regional Hub (${cleanPin.slice(0, 3)})`;
    days = 3;
  }

  const d = new Date();
  d.setDate(d.getDate() + days);
  const options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
  const estimatedDateText = d.toLocaleDateString('en-IN', options);

  return {
    pincode: cleanPin,
    city,
    state,
    deliveryDays: days,
    codAvailable: true,
    standardChargePaise: 0,
    estimatedDateText,
  };
}
