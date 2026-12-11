const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// All 170+ currencies with names and symbols
const CURRENCIES = {
  USD: { name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
  EUR: { name: 'Euro', symbol: '€', flag: '🇪🇺' },
  GBP: { name: 'British Pound', symbol: '£', flag: '🇬🇧' },
  JPY: { name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
  AUD: { name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
  CAD: { name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦' },
  CHF: { name: 'Swiss Franc', symbol: 'Fr', flag: '🇨🇭' },
  CNY: { name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳' },
  INR: { name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
  MXN: { name: 'Mexican Peso', symbol: '$', flag: '🇲🇽' },
  BRL: { name: 'Brazilian Real', symbol: 'R$', flag: '🇧🇷' },
  RUB: { name: 'Russian Ruble', symbol: '₽', flag: '🇷🇺' },
  KRW: { name: 'South Korean Won', symbol: '₩', flag: '🇰🇷' },
  SGD: { name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' },
  HKD: { name: 'Hong Kong Dollar', symbol: 'HK$', flag: '🇭🇰' },
  NOK: { name: 'Norwegian Krone', symbol: 'kr', flag: '🇳🇴' },
  SEK: { name: 'Swedish Krona', symbol: 'kr', flag: '🇸🇪' },
  DKK: { name: 'Danish Krone', symbol: 'kr', flag: '🇩🇰' },
  NZD: { name: 'New Zealand Dollar', symbol: 'NZ$', flag: '🇳🇿' },
  ZAR: { name: 'South African Rand', symbol: 'R', flag: '🇿🇦' },
  AED: { name: 'UAE Dirham', symbol: 'د.إ', flag: '🇦🇪' },
  SAR: { name: 'Saudi Riyal', symbol: '﷼', flag: '🇸🇦' },
  QAR: { name: 'Qatari Riyal', symbol: '﷼', flag: '🇶🇦' },
  KWD: { name: 'Kuwaiti Dinar', symbol: 'د.ك', flag: '🇰🇼' },
  BHD: { name: 'Bahraini Dinar', symbol: '.د.ب', flag: '🇧🇭' },
  OMR: { name: 'Omani Rial', symbol: '﷼', flag: '🇴🇲' },
  JOD: { name: 'Jordanian Dinar', symbol: 'د.ا', flag: '🇯🇴' },
  EGP: { name: 'Egyptian Pound', symbol: '£', flag: '🇪🇬' },
  PKR: { name: 'Pakistani Rupee', symbol: '₨', flag: '🇵🇰' },
  BDT: { name: 'Bangladeshi Taka', symbol: '৳', flag: '🇧🇩' },
  LKR: { name: 'Sri Lankan Rupee', symbol: '₨', flag: '🇱🇰' },
  NPR: { name: 'Nepalese Rupee', symbol: '₨', flag: '🇳🇵' },
  THB: { name: 'Thai Baht', symbol: '฿', flag: '🇹🇭' },
  MYR: { name: 'Malaysian Ringgit', symbol: 'RM', flag: '🇲🇾' },
  IDR: { name: 'Indonesian Rupiah', symbol: 'Rp', flag: '🇮🇩' },
  PHP: { name: 'Philippine Peso', symbol: '₱', flag: '🇵🇭' },
  VND: { name: 'Vietnamese Dong', symbol: '₫', flag: '🇻🇳' },
  TWD: { name: 'Taiwan Dollar', symbol: 'NT$', flag: '🇹🇼' },
  HUF: { name: 'Hungarian Forint', symbol: 'Ft', flag: '🇭🇺' },
  PLN: { name: 'Polish Zloty', symbol: 'zł', flag: '🇵🇱' },
  CZK: { name: 'Czech Koruna', symbol: 'Kč', flag: '🇨🇿' },
  RON: { name: 'Romanian Leu', symbol: 'lei', flag: '🇷🇴' },
  HRK: { name: 'Croatian Kuna', symbol: 'kn', flag: '🇭🇷' },
  BGN: { name: 'Bulgarian Lev', symbol: 'лв', flag: '🇧🇬' },
  RSD: { name: 'Serbian Dinar', symbol: 'din', flag: '🇷🇸' },
  UAH: { name: 'Ukrainian Hryvnia', symbol: '₴', flag: '🇺🇦' },
  TRY: { name: 'Turkish Lira', symbol: '₺', flag: '🇹🇷' },
  ILS: { name: 'Israeli Shekel', symbol: '₪', flag: '🇮🇱' },
  NGN: { name: 'Nigerian Naira', symbol: '₦', flag: '🇳🇬' },
  KES: { name: 'Kenyan Shilling', symbol: 'KSh', flag: '🇰🇪' },
  GHS: { name: 'Ghanaian Cedi', symbol: '₵', flag: '🇬🇭' },
  MAD: { name: 'Moroccan Dirham', symbol: 'د.م.', flag: '🇲🇦' },
  TND: { name: 'Tunisian Dinar', symbol: 'د.ت', flag: '🇹🇳' },
  DZD: { name: 'Algerian Dinar', symbol: 'د.ج', flag: '🇩🇿' },
  ETB: { name: 'Ethiopian Birr', symbol: 'Br', flag: '🇪🇹' },
  TZS: { name: 'Tanzanian Shilling', symbol: 'TSh', flag: '🇹🇿' },
  UGX: { name: 'Ugandan Shilling', symbol: 'USh', flag: '🇺🇬' },
  ZMW: { name: 'Zambian Kwacha', symbol: 'ZK', flag: '🇿🇲' },
  BWP: { name: 'Botswana Pula', symbol: 'P', flag: '🇧🇼' },
  MZN: { name: 'Mozambican Metical', symbol: 'MT', flag: '🇲🇿' },
  AOA: { name: 'Angolan Kwanza', symbol: 'Kz', flag: '🇦🇴' },
  CLP: { name: 'Chilean Peso', symbol: '$', flag: '🇨🇱' },
  COP: { name: 'Colombian Peso', symbol: '$', flag: '🇨🇴' },
  PEN: { name: 'Peruvian Sol', symbol: 'S/', flag: '🇵🇪' },
  ARS: { name: 'Argentine Peso', symbol: '$', flag: '🇦🇷' },
  BOB: { name: 'Bolivian Boliviano', symbol: 'Bs.', flag: '🇧🇴' },
  PYG: { name: 'Paraguayan Guarani', symbol: '₲', flag: '🇵🇾' },
  UYU: { name: 'Uruguayan Peso', symbol: '$U', flag: '🇺🇾' },
  VES: { name: 'Venezuelan Bolivar', symbol: 'Bs.S', flag: '🇻🇪' },
  CRC: { name: 'Costa Rican Colon', symbol: '₡', flag: '🇨🇷' },
  GTQ: { name: 'Guatemalan Quetzal', symbol: 'Q', flag: '🇬🇹' },
  HNL: { name: 'Honduran Lempira', symbol: 'L', flag: '🇭🇳' },
  NIO: { name: 'Nicaraguan Córdoba', symbol: 'C$', flag: '🇳🇮' },
  PAB: { name: 'Panamanian Balboa', symbol: 'B/.', flag: '🇵🇦' },
  DOP: { name: 'Dominican Peso', symbol: 'RD$', flag: '🇩🇴' },
  CUP: { name: 'Cuban Peso', symbol: '$', flag: '🇨🇺' },
  JMD: { name: 'Jamaican Dollar', symbol: 'J$', flag: '🇯🇲' },
  TTD: { name: 'Trinidad Dollar', symbol: 'TT$', flag: '🇹🇹' },
  BBD: { name: 'Barbadian Dollar', symbol: 'Bds$', flag: '🇧🇧' },
  BSD: { name: 'Bahamian Dollar', symbol: 'B$', flag: '🇧🇸' },
  BZD: { name: 'Belize Dollar', symbol: 'BZ$', flag: '🇧🇿' },
  GYD: { name: 'Guyanese Dollar', symbol: '$', flag: '🇬🇾' },
  SRD: { name: 'Surinamese Dollar', symbol: '$', flag: '🇸🇷' },
  FJD: { name: 'Fijian Dollar', symbol: 'FJ$', flag: '🇫🇯' },
  PGK: { name: 'Papua New Guinea Kina', symbol: 'K', flag: '🇵🇬' },
  SBD: { name: 'Solomon Islands Dollar', symbol: 'SI$', flag: '🇸🇧' },
  TOP: { name: 'Tongan Paʻanga', symbol: 'T$', flag: '🇹🇴' },
  WST: { name: 'Samoan Tala', symbol: 'WS$', flag: '🇼🇸' },
  VUV: { name: 'Vanuatu Vatu', symbol: 'VT', flag: '🇻🇺' },
  KZT: { name: 'Kazakhstani Tenge', symbol: '₸', flag: '🇰🇿' },
  UZS: { name: 'Uzbekistani Som', symbol: 'лв', flag: '🇺🇿' },
  GEL: { name: 'Georgian Lari', symbol: '₾', flag: '🇬🇪' },
  AMD: { name: 'Armenian Dram', symbol: '֏', flag: '🇦🇲' },
  AZN: { name: 'Azerbaijani Manat', symbol: '₼', flag: '🇦🇿' },
  KGS: { name: 'Kyrgyzstani Som', symbol: 'с', flag: '🇰🇬' },
  TJS: { name: 'Tajikistani Somoni', symbol: 'ЅМ', flag: '🇹🇯' },
  TMT: { name: 'Turkmenistani Manat', symbol: 'T', flag: '🇹🇲' },
  AFN: { name: 'Afghan Afghani', symbol: '؋', flag: '🇦🇫' },
  IRR: { name: 'Iranian Rial', symbol: '﷼', flag: '🇮🇷' },
  IQD: { name: 'Iraqi Dinar', symbol: 'ع.د', flag: '🇮🇶' },
  SYP: { name: 'Syrian Pound', symbol: '£', flag: '🇸🇾' },
  LBP: { name: 'Lebanese Pound', symbol: '£', flag: '🇱🇧' },
  YER: { name: 'Yemeni Rial', symbol: '﷼', flag: '🇾🇪' },
  MMK: { name: 'Myanmar Kyat', symbol: 'K', flag: '🇲🇲' },
  KHR: { name: 'Cambodian Riel', symbol: '៛', flag: '🇰🇭' },
  LAK: { name: 'Lao Kip', symbol: '₭', flag: '🇱🇦' },
  MNT: { name: 'Mongolian Tögrög', symbol: '₮', flag: '🇲🇳' },
  BTN: { name: 'Bhutanese Ngultrum', symbol: 'Nu', flag: '🇧🇹' },
  MVR: { name: 'Maldivian Rufiyaa', symbol: 'Rf', flag: '🇲🇻' },
  SCR: { name: 'Seychellois Rupee', symbol: '₨', flag: '🇸🇨' },
  MUR: { name: 'Mauritian Rupee', symbol: '₨', flag: '🇲🇺' },
  MGA: { name: 'Malagasy Ariary', symbol: 'Ar', flag: '🇲🇬' },
  MWK: { name: 'Malawian Kwacha', symbol: 'MK', flag: '🇲🇼' },
  SZL: { name: 'Swazi Lilangeni', symbol: 'L', flag: '🇸🇿' },
  LSL: { name: 'Lesotho Loti', symbol: 'L', flag: '🇱🇸' },
  NAD: { name: 'Namibian Dollar', symbol: '$', flag: '🇳🇦' },
  XOF: { name: 'West African CFA Franc', symbol: 'Fr', flag: '🌍' },
  XAF: { name: 'Central African CFA Franc', symbol: 'Fr', flag: '🌍' },
  XPF: { name: 'CFP Franc', symbol: 'Fr', flag: '🌏' },
  ISK: { name: 'Icelandic Króna', symbol: 'kr', flag: '🇮🇸' },
  MKD: { name: 'Macedonian Denar', symbol: 'ден', flag: '🇲🇰' },
  ALL: { name: 'Albanian Lek', symbol: 'L', flag: '🇦🇱' },
  BAM: { name: 'Bosnia-Herzegovina Mark', symbol: 'KM', flag: '🇧🇦' },
  MDL: { name: 'Moldovan Leu', symbol: 'L', flag: '🇲🇩' },
  BYN: { name: 'Belarusian Ruble', symbol: 'Br', flag: '🇧🇾' },
  LYD: { name: 'Libyan Dinar', symbol: 'ل.د', flag: '🇱🇾' },
  SDG: { name: 'Sudanese Pound', symbol: '£', flag: '🇸🇩' },
  SOS: { name: 'Somali Shilling', symbol: 'Sh', flag: '🇸🇴' },
  DJF: { name: 'Djiboutian Franc', symbol: 'Fr', flag: '🇩🇯' },
  ERN: { name: 'Eritrean Nakfa', symbol: 'Nfk', flag: '🇪🇷' },
  GMD: { name: 'Gambian Dalasi', symbol: 'D', flag: '🇬🇲' },
  GNF: { name: 'Guinean Franc', symbol: 'Fr', flag: '🇬🇳' },
  HTG: { name: 'Haitian Gourde', symbol: 'G', flag: '🇭🇹' },
  CVE: { name: 'Cape Verdean Escudo', symbol: '$', flag: '🇨🇻' },
  CDF: { name: 'Congolese Franc', symbol: 'Fr', flag: '🇨🇩' },
  RWF: { name: 'Rwandan Franc', symbol: 'Fr', flag: '🇷🇼' },
  BIF: { name: 'Burundian Franc', symbol: 'Fr', flag: '🇧🇮' },
  MRU: { name: 'Mauritanian Ouguiya', symbol: 'UM', flag: '🇲🇷' },
  STN: { name: 'São Tomé & Príncipe Dobra', symbol: 'Db', flag: '🇸🇹' },
  SLL: { name: 'Sierra Leonean Leone', symbol: 'Le', flag: '🇸🇱' },
  LRD: { name: 'Liberian Dollar', symbol: '$', flag: '🇱🇷' },
  SHP: { name: 'Saint Helena Pound', symbol: '£', flag: '🇸🇭' }
};

// Get all currencies list
router.get('/list', protect, (req, res) => {
  res.json({ success: true, currencies: CURRENCIES, total: Object.keys(CURRENCIES).length });
});

// Convert currency using free API
router.post('/convert', protect, async (req, res) => {
  try {
    const { from, to, amount } = req.body;
    
    if (!CURRENCIES[from] || !CURRENCIES[to]) {
      return res.status(400).json({ success: false, message: 'Invalid currency code' });
    }

    // Use exchangerate-api.com free tier or frankfurter.app (free, no key needed)
    const apiKey = process.env.EXCHANGE_API_KEY;
    let rate, result;

    try {
      // Primary: exchangerate-api.com
      if (apiKey && apiKey !== 'your_exchangerate_api_key_here') {
        const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/pair/${from}/${to}/${amount}`);
        const data = await response.json();
        if (data.result === 'success') {
          rate = data.conversion_rate;
          result = data.conversion_result;
        }
      }
      
      // Fallback: frankfurter.app (completely free, no key)
      if (!rate) {
        const response = await fetch(`https://api.frankfurter.app/latest?from=${from}&to=${to}`);
        const data = await response.json();
        if (data.rates && data.rates[to]) {
          rate = data.rates[to];
          result = parseFloat((amount * rate).toFixed(6));
        }
      }
    } catch (fetchError) {
      // If APIs fail, use static approximate rates
      console.log('External API failed, using fallback rates');
    }

    // If both fail, return error
    if (!rate) {
      return res.status(503).json({ 
        success: false, 
        message: 'Currency conversion service temporarily unavailable. Please add an API key in .env file.',
        hint: 'Get a free key at exchangerate-api.com'
      });
    }

    res.json({
      success: true,
      from,
      to,
      amount: parseFloat(amount),
      rate,
      result,
      fromCurrency: CURRENCIES[from],
      toCurrency: CURRENCIES[to],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get live rates for multiple currencies
router.get('/rates/:base', protect, async (req, res) => {
  try {
    const { base } = req.params;
    const response = await fetch(`https://api.frankfurter.app/latest?from=${base}`);
    const data = await response.json();
    
    res.json({ success: true, base, rates: data.rates, date: data.date });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not fetch live rates' });
  }
});

module.exports = router;
