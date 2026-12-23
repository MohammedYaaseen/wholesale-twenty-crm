import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  F_SP_ADDRESS,
  F_SP_ALLOW_NEG_STOCK,
  F_SP_BANK_DETAILS,
  F_SP_FY,
  F_SP_GSTIN,
  F_SP_NAME,
  F_SP_PHONE,
  F_SP_STATE_CODE,
  F_SP_TRADE_NAME,
  F_SP_UPI_VPA,
  OBJ_SHOP_PROFILE,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: OBJ_SHOP_PROFILE,
  nameSingular: 'shopProfile',
  namePlural: 'shopProfiles',
  labelSingular: 'Shop Profile',
  labelPlural: 'Shop Profiles',
  description: 'Wholesale shop GSTIN, state code, bank details, UPI ID, and billing defaults.',
  icon: 'IconBuildingStore',
  labelIdentifierFieldMetadataUniversalIdentifier: F_SP_NAME,
  fields: [
    { universalIdentifier: F_SP_NAME, type: FieldType.TEXT, name: 'legalName', label: 'Legal Name', icon: 'IconBuilding' },
    { universalIdentifier: F_SP_TRADE_NAME, type: FieldType.TEXT, name: 'tradeName', label: 'Trade Name', icon: 'IconTag' },
    { universalIdentifier: F_SP_GSTIN, type: FieldType.TEXT, name: 'gstin', label: 'GSTIN', icon: 'IconReceiptTax' },
    { universalIdentifier: F_SP_STATE_CODE, type: FieldType.TEXT, name: 'stateCode', label: 'State Code', icon: 'IconMapPin' },
    { universalIdentifier: F_SP_ADDRESS, type: FieldType.TEXT, name: 'address', label: 'Address', icon: 'IconMap' },
    { universalIdentifier: F_SP_PHONE, type: FieldType.TEXT, name: 'phone', label: 'Phone', icon: 'IconPhone' },
    { universalIdentifier: F_SP_BANK_DETAILS, type: FieldType.TEXT, name: 'bankDetails', label: 'Bank Details', icon: 'IconBuildingBank' },
    { universalIdentifier: F_SP_UPI_VPA, type: FieldType.TEXT, name: 'upiVpa', label: 'UPI VPA', icon: 'IconQrcode' },
    { universalIdentifier: F_SP_FY, type: FieldType.TEXT, name: 'financialYear', label: 'Financial Year', icon: 'IconCalendar' },
    { universalIdentifier: F_SP_ALLOW_NEG_STOCK, type: FieldType.BOOLEAN, name: 'allowNegativeStock', label: 'Allow Negative Stock', icon: 'IconAlertTriangle', defaultValue: false },
  ],
});
