import companyJson from './global/company.json';
import cookieConsentJson from './global/cookie-consent.json';
import floatingBarJson from './global/floating-bar.json';
import formMessagesJson from './global/form-messages.json';
import legalJson from './global/legal.json';
import lightboxJson from './global/lightbox.json';
import seoJson from './global/seo.json';
import siteJson from './global/site.json';
import breadcrumbsJson from './navigation/breadcrumbs.json';
import footerJson from './navigation/footer.json';
import headerJson from './navigation/header.json';
import ctaJson from './sections/cta.json';
import heroJson from './sections/hero.json';
import locationSectionJson from './sections/location-section.json';
import servicesJson from './sections/services.json';
import testimonialsJson from './sections/testimonials.json';
import privacyPageJson from './pages/privacy-policy.json';
import restaurantSectionJson from './sections/restaurant-section.json';
import whatsappJson from './global/whatsapp.json';
import bookingJson from './global/booking.json';
import bookingEnJson from './en/booking.json';
import locationSectionEnJson from './en/location-section.json';
import restaurantSectionEnJson from './en/restaurant-section.json';
import { localize } from '../utils/localize';
import type { Locale } from '../i18n';
import {
  companySchema,
  cookieConsentSchema,
  ctaSectionSchema,
  floatingBarSchema,
  footerSchema,
  formMessagesSchema,
  headerSchema,
  heroSchema,
  legalSchema,
  lightboxSchema,
  locationSectionSchema,
  pageSchema,
  seoSchema,
  servicesSchema,
  siteSchema,
  testimonialsSchema,
  breadcrumbsSchema,
  restaurantSectionSchema,
  whatsappSchema,
  bookingSchema,
} from './schemas';

// Parse content at build time so a malformed JSON file fails with a useful error.
export const site = siteSchema.parse(siteJson);
export const company = companySchema.parse(companyJson);
export const seo = seoSchema.parse(seoJson);
export const cookieConsent = cookieConsentSchema.parse(cookieConsentJson);
export const floatingBar = floatingBarSchema.parse(floatingBarJson);
export const formMessages = formMessagesSchema.parse(formMessagesJson);
export const legal = legalSchema.parse(legalJson);
export const lightbox = lightboxSchema.parse(lightboxJson);
export const breadcrumbs = breadcrumbsSchema.parse(breadcrumbsJson);
export const header = headerSchema.parse(headerJson);
export const footer = footerSchema.parse(footerJson);
export const hero = heroSchema.parse(heroJson);
export const services = servicesSchema.parse(servicesJson);
export const testimonials = testimonialsSchema.parse(testimonialsJson);
export const cta = ctaSectionSchema.parse(ctaJson);
export const privacyPage = pageSchema.parse(privacyPageJson);
export const locationSection = locationSectionSchema.parse(locationSectionJson);
export const restaurantSection = restaurantSectionSchema.parse(restaurantSectionJson);
export const whatsapp = whatsappSchema.parse(whatsappJson);
export const booking = bookingSchema.parse(bookingJson);

// English versions: the Spanish content plus the translated texts of src/data/en/.
const locationSectionEn = locationSectionSchema.parse(localize(locationSectionJson, locationSectionEnJson));
const restaurantSectionEn = restaurantSectionSchema.parse(localize(restaurantSectionJson, restaurantSectionEnJson));
const bookingEn = bookingSchema.parse(localize(bookingJson, bookingEnJson));

export const getLocationSection = (locale: Locale) => (locale === 'en' ? locationSectionEn : locationSection);
export const getRestaurantSection = (locale: Locale) => (locale === 'en' ? restaurantSectionEn : restaurantSection);
export const getBooking = (locale: Locale) => (locale === 'en' ? bookingEn : booking);