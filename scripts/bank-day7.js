'use strict';
/**
 * Day 007 categories (q24-q30): supermarkets, fashion & footwear, dentists & opticians, toys & tech, home & garden,
 * public services, sports venues. Same rules and helpers as scripts/bank-day4.js (see there for the source kinds).
 * Blanchardstown Centre stores come from the centre's own store directory (one page per store), placed at the centre.
 * Data © OpenStreetMap contributors (ODbL 1.0).
 */
const { buildFrom } = require('./bank-day4');

const BC_LL = [53.39285, -6.38954];                               // Blanchardstown Centre (bank answer "Blanchardstown Centre")
const bc = slug => ({ web: `https://blanchardstowncentre.ie/store-directory/${slug}/`, ll: BC_LL });
const GP_DENT = 'https://www.goldenpages.ie/dentist/dublin-15-dublin/';
const WC = slug => `https://www.whatclinic.com/dentists/ireland/county-dublin/blanchardstown/${slug}`;

const LIST = [
  /* ---------------------------------------------------------------- Q24 Supermarkets */
  [24, 'Tesco', 'Blanchardstown', { osm: 'Tesco', type: 'shop/supermarket', aliases: ['Tesco Extra', 'Tesco Blanchardstown', 'Tesco Hartstown', 'Tesco Tyrrelstown', 'Tescos', "Tesco's", 'Tesco Roselawn'], prior: 0.25 }],
  [24, 'Dunnes Stores', 'Blanchardstown', { osm: 'Dunnes Stores', type: 'shop/supermarket', aliases: ['Dunnes', 'Dunnes Store', 'Dunnes Stores Blanchardstown', 'Dunnes Ongar', 'Dunnes Stores Ongar'], prior: 0.22 }],
  [24, 'Lidl', 'Blanchardstown', { osm: 'Lidl', type: 'shop/supermarket', aliases: ['Lidl Blanchardstown', 'Lidl Castleknock', 'Lidl Clonsilla', 'Lidls'], prior: 0.15 }],
  [24, 'Aldi', 'Blanchardstown', { osm: 'Aldi', type: 'shop/supermarket', aliases: ['Aldi Blanchardstown', 'Aldi Ongar', 'Aldi Mulhuddart', 'Aldis'], prior: 0.13 }],
  [24, 'SuperValu', 'Blanchardstown Village', { osm: 'SuperValu', type: 'shop/supermarket', aliases: ['Super Valu', 'SuperValu Blanchardstown', 'SuperValu Ongar', 'Superquinn', 'Super Quinn', 'Superquinn Blanchardstown'], abbr: ['SV'], prior: 0.08 }],
  [24, 'Marks & Spencer Food Hall', 'Blanchardstown', { ...bc('marks-and-spencer'), aliases: ['M&S', 'M and S', 'Marks and Spencer', 'Marks & Spencer', 'Marks and Spencers', 'Marks and Sparks', 'M&S Food', 'M&S Foodhall', 'M&S Food Hall', 'Marks'], prior: 0.05 }],
  [24, 'Eurospar', 'Hartstown', { osm: 'Eurospar', aliases: ['Euro Spar', 'EuroSpar', 'Eurospar Hartstown'], prior: 0.03 }],
  [24, 'Spar', 'Blanchardstown', { osm: 'Spar', type: 'shop/convenience', aliases: ['Spar Blanchardstown', 'Spar Clonsilla', 'Spar Castleknock', 'Spar Mulhuddart', 'Spar Ongar', "Spar Weaver's Row"], prior: 0.06 }],
  [24, 'Centra', 'Carpenterstown', { osm: 'Centra', type: 'shop/convenience', aliases: ['Centra Carpenterstown', 'Centra Blanchardstown', 'Centra Ongar'], prior: 0.05 }],
  [24, 'Polonez', 'Blanchardstown', { osm: 'Polonez', aliases: ['Polonez Polish Food', 'Polonez Polish Shop', 'Polonez Supermarket'], prior: 0.01 }],
  [24, 'Lituanica', 'Blanchardstown', { osm: 'Lituanica', aliases: ['Lituanica Lithuanian Shop', 'Lituanica Supermarket'], prior: 0.01 }],
  [24, 'Bombay Bazar', 'Blanchardstown', { osm: 'Bombay Bazar', aliases: ['Bombay Bazaar', 'Bombay Bazar Blanchardstown'], prior: 0.01 }],

  /* ---------------------------------------------------------------- Q30 Fashion & Footwear (Blanchardstown Centre unless noted) */
  [30, 'Penneys', 'Blanchardstown', { osm: 'Penneys', aliases: ['Primark', 'Penneys Blanchardstown', "Penney's"], prior: 0.25 }],
  [30, 'Next', 'Blanchardstown', { osm: 'Next', aliases: ['Next Blanchardstown', 'Next Clothing'], prior: 0.06 }],
  [30, 'H&M', 'Blanchardstown', { ...bc('hm'), aliases: ['H and M', 'HM', 'H & M', 'Hennes', 'Hennes & Mauritz', 'Hennes and Mauritz'], prior: 0.1 }],
  [30, 'Zara', 'Blanchardstown', { ...bc('zara'), aliases: ['Zara Blanchardstown'], prior: 0.06 }],
  [30, 'River Island', 'Blanchardstown', { ...bc('river-island'), aliases: ['River Island Blanchardstown'], abbr: ['RI'], prior: 0.05 }],
  [30, 'TK Maxx', 'Blanchardstown', { ...bc('tk-maxx'), aliases: ['TKMaxx', 'TK Max', 'T K Maxx', 'TK MAXX'], prior: 0.06 }],
  [30, 'JD Sports', 'Blanchardstown', { ...bc('jd-sports'), aliases: ['JD', 'JDs', 'JD Sports Blanchardstown'], prior: 0.08 }],
  [30, 'Lifestyle Sports', 'Blanchardstown', { ...bc('lifestyle-sports'), aliases: ['Lifestyle', 'Life Style Sports'], prior: 0.04 }],
  [30, 'Elverys Sports', 'Blanchardstown', { ...bc('elverys-sports'), aliases: ['Elverys', "Elvery's", 'Elvery Sports', 'Elverys Intersport'], prior: 0.04 }],
  [30, 'Nike Unite', 'Blanchardstown', { ...bc('nike-unite'), aliases: ['Nike', 'Nike Store', 'Nike Blanchardstown', 'NIKE UNITE'], prior: 0.04 }],
  [30, 'Footlocker', 'Blanchardstown', { ...bc('footlocker-2'), aliases: ['Foot Locker', 'Footlocker Blanchardstown'], prior: 0.03 }],
  [30, 'Schuh', 'Blanchardstown', { ...bc('schuh'), aliases: ['Schuh Blanchardstown', 'Shuh'], prior: 0.03 }],
  [30, 'Skechers', 'Blanchardstown', { ...bc('skechers'), aliases: ['Sketchers'], prior: 0.02 }],
  [30, 'Pavers', 'Blanchardstown', { ...bc('pavers'), aliases: ['Pavers Shoes', 'Pavers Shoe Shop'], prior: 0.01 }],
  [30, 'Ecco', 'Blanchardstown', { ...bc('ecco'), aliases: ['Ecco Shoes'], prior: 0.01 }],
  [30, 'Cans Footwear', 'Blanchardstown', { ...bc('cans-footwear'), aliases: ['Cans', 'Cans Shoes'], prior: 0.01 }],
  [30, 'Bershka', 'Blanchardstown', { ...bc('bershka'), aliases: ['Berska'], prior: 0.02 }],
  [30, 'Mango', 'Blanchardstown', { ...bc('mango'), aliases: ['Mango Blanchardstown'], prior: 0.02 }],
  [30, 'Hollister', 'Blanchardstown', { ...bc('hollister'), aliases: ['Hollister Co', 'Hollister Co.'], prior: 0.03 }],
  [30, 'Jack and Jones', 'Blanchardstown', { ...bc('jack-and-jones'), aliases: ['Jack & Jones', 'Jack n Jones'], abbr: ['J&J'], prior: 0.02 }],
  [30, 'Vero Moda', 'Blanchardstown', { ...bc('vero-moda'), aliases: ['VeroModa'], prior: 0.01 }],
  [30, 'Vila', 'Blanchardstown', { ...bc('vila'), aliases: ['Vila Clothes'], prior: 0.01 }],
  [30, 'Diesel', 'Blanchardstown', { ...bc('diesel'), aliases: ['Diesel Store'], prior: 0.01 }],
  [30, 'Calvin Klein', 'Blanchardstown', { ...bc('calvin-klein'), aliases: ['CK Calvin Klein'], abbr: ['CK'], prior: 0.01 }],
  [30, 'Tommy Hilfiger', 'Blanchardstown', { ...bc('tommy-hilfiger'), aliases: ['Tommy', 'Hilfiger'], prior: 0.01 }],
  [30, 'The North Face', 'Blanchardstown', { ...bc('the-north-face'), aliases: ['North Face'], abbr: ['TNF'], prior: 0.02 }],
  [30, '53 Degrees North', 'Blanchardstown', { ...bc('53-degrees-north'), aliases: ['53 North', 'Fifty Three Degrees North', '53 Degrees'], prior: 0.02 }],
  [30, 'Regatta Great Outdoors', 'Blanchardstown', { ...bc('regatta-great-outdoors'), aliases: ['Regatta'], prior: 0.01 }],
  [30, 'McGuirks Golf', 'Blanchardstown', { ...bc('mcguirks-golf'), aliases: ["McGuirk's Golf", 'McGuirks', "McGuirk's"], prior: 0.01 }],
  [30, 'Carraig Donn', 'Blanchardstown', { ...bc('carraig-donn'), aliases: ['Carraig Don'], prior: 0.01 }],
  [30, 'Best Menswear', 'Blanchardstown', { ...bc('best-menswear'), aliases: ['Best Mens Wear', 'Best Menswear Blanchardstown'], prior: 0.01 }],
  [30, 'Diffney', 'Blanchardstown', { ...bc('diffney'), aliases: ['Diffneys', "Diffney's"], prior: 0.01 }],
  [30, 'Dylan Oaks', 'Blanchardstown', { ...bc('dylan-oaks'), aliases: ['Dylan Oakes'], prior: 0.01 }],
  [30, 'Hobbs London', 'Blanchardstown', { ...bc('hobbs-london'), aliases: ['Hobbs'], prior: 0.01 }],
  [30, 'Phase Eight', 'Blanchardstown', { ...bc('phase-eight'), aliases: ['Phase 8'], prior: 0.01 }],
  [30, 'BT2', 'Blanchardstown', { ...bc('bt2'), aliases: ['BT 2', 'Brown Thomas 2'], prior: 0.01 }],
  [30, 'Dunnes Stores', 'Blanchardstown', { ...bc('dunnes-stores'), aliases: ['Dunnes', 'Dunnes Store'], prior: 0.06 }],
  [30, 'Marks & Spencer', 'Blanchardstown', { ...bc('marks-and-spencer'), aliases: ['M&S', 'M and S', 'Marks and Spencer', 'Marks and Spencers', 'Marks and Sparks'], prior: 0.03 }],

  /* ---------------------------------------------------------------- Q25 Dentists & Opticians */
  [25, 'Specsavers', 'Blanchardstown', { ...bc('specsavers'), aliases: ['Spec Savers', 'Specsavers Blanchardstown', 'Specsavers Opticians'], prior: 0.3 }],
  [25, 'Vision Express', 'Blanchardstown', { ...bc('vision-express'), aliases: ['Vision Express Blanchardstown', 'Vision Express Opticians'], prior: 0.12 }],
  [25, "Mairead O'Leary Opticians", 'Blanchardstown', { ...bc('mairead-oleary'), aliases: ["Mairead O'Leary", 'Mairead OLeary', "Mairéad O'Leary"], prior: 0.03 }],
  [25, 'The Optician Castleknock', 'Castleknock', { osm: 'The Optician', aliases: ['The Optician', 'Castleknock Optician', 'Castleknock Opticians'], prior: 0.02 }],
  [25, 'Blanchardstown Centre Dental Surgery', 'Blanchardstown', { web: 'https://www.goldenpages.ie/blanchardstown-centre-dental-surgery-dublin-D15/', ll: BC_LL, aliases: ['Blanchardstown Centre Dental', 'Blanch Centre Dentist', 'Dental Surgery Blanchardstown Centre'], prior: 0.06 }],
  [25, 'Village Dental Practice', 'Blanchardstown Village', { web: WC('village-dental-practice'), aliases: ['Village Dental', 'Village Dentist', 'Blanchardstown Village Dental'], prior: 0.04 }],
  [25, 'The Plaza Dental Practice', 'Blanchardstown Village', { web: WC('the-plaza-dental-practice'), aliases: ['Plaza Dental', 'Plaza Dental Practice', 'The Plaza Dental'], prior: 0.03 }],
  [25, 'Smiles Dental Blanchardstown', 'Blanchardstown', { web: 'https://www.smiles.ie/book-now/dublin-15-blanchardstown', aliases: ['Smiles Dental', 'Smiles', 'Smiles Blanchardstown'], prior: 0.04 }],
  [25, 'Loomes Dental Surgery', 'Blanchardstown', { osm: 'Adrian M Loomes', aliases: ['Loomes Dental', 'Adrian Loomes', 'Adrian M Loomes', 'Loomes Dentist'], prior: 0.02 }],
  [25, 'Blanchardstown Denture Studio', 'Blanchardstown', { web: 'https://whatclinic.com/dentists/ireland/county-dublin/blanchardstown/blanchardstown-denture-studio', aliases: ['Denture Studio', 'Blanchardstown Dentures'], prior: 0.01 }],
  [25, 'Giles Baily Dental', 'Blanchardstown', { osm: 'Giles Baily', aliases: ['Giles Baily', 'Giles Bailey', 'Giles Bailey Dental'], prior: 0.01 }],
  [25, 'Castleknock Dental Practice', 'Castleknock', { osm: 'Castleknock Dental Practice', aliases: ['Castleknock Dental', 'Castleknock Dentist'], prior: 0.04 }],
  [25, 'Dental House Castleknock', 'Castleknock', { osm: 'Dental House Castleknock Orthodontics & Implant Care', aliases: ['Dental House', 'Dental House Castleknock Orthodontics', 'Dental House Castleknock Orthodontics & Implant Care'], prior: 0.02 }],
  [25, 'Byrne Dental', 'Castleknock', { web: WC('byrne-dental'), aliases: ['Byrne Dental Castleknock', 'Byrnes Dental'], prior: 0.02 }],
  [25, 'Pearls Dental Clinic', 'Castleknock', { web: 'https://whatclinic.com/dentists/ireland/county-dublin/castleknock/pearls-dental-clinic-castleknock', aliases: ['Pearls Dental', 'Pearls Dental Castleknock', 'Pearls'], prior: 0.01 }],
  [25, 'Mooney Dental Surgery', 'Clonsilla', { web: GP_DENT, aliases: ['Mooney Dental', 'Mooneys Dental'], prior: 0.01 }],

  /* ---------------------------------------------------------------- Q26 Toys, Music, Phones & Tech */
  [26, 'Smyths Toys Superstore', 'Blanchardstown', { ...bc('smyths-toys-superstore'), aliases: ['Smyths', 'Smyths Toys', "Smyth's", 'Smyths Toy Store', 'Smyths Blanchardstown'], prior: 0.25 }],
  [26, 'LEGO Store', 'Blanchardstown', { ...bc('lego-store'), aliases: ['Lego', 'The Lego Store', 'LEGO® Store', 'Lego Shop'], prior: 0.06 }],
  [26, 'Build-A-Bear Workshop', 'Blanchardstown', { ...bc('build-a-bear'), aliases: ['Build A Bear', 'Build-A-Bear', 'Build a Bear Workshop'], abbr: ['BAB'], prior: 0.04 }],
  [26, 'Eason', 'Blanchardstown', { ...bc('eason'), aliases: ['Easons', "Eason's", 'Eason Blanchardstown'], prior: 0.06 }],
  [26, 'Smiggle', 'Blanchardstown', { ...bc('smiggle'), aliases: ['Smiggles'], prior: 0.02 }],
  [26, 'Flying Tiger', 'Blanchardstown', { ...bc('flying-tiger'), aliases: ['Flying Tiger Copenhagen', 'Tiger'], prior: 0.03 }],
  [26, 'Art & Hobby', 'Blanchardstown', { ...bc('art-hobby'), aliases: ['Art and Hobby', 'Art & Hobby Shop'], prior: 0.01 }],
  [26, 'Gadget Geek', 'Blanchardstown', { ...bc('gadget-geek'), aliases: ['Gadget Geeks'], prior: 0.01 }],
  [26, 'Card Factory', 'Blanchardstown', { ...bc('cardfactory'), aliases: ['Cardfactory'], prior: 0.01 }],
  [26, 'Golden Discs', 'Blanchardstown', { ...bc('golden-discs'), aliases: ['Golden Disc', 'Golden Discs Blanchardstown'], prior: 0.03 }],
  [26, 'Waltons Music', 'Blanchardstown', { ...bc('waltons-music'), aliases: ['Waltons', "Walton's", "Walton's Music"], prior: 0.02 }],
  [26, "Currys", 'Blanchardstown', { ...bc('currys'), aliases: ["Curry's", 'Currys PC World', 'PC World', 'Currys Blanchardstown'], prior: 0.12 }],
  [26, 'Harvey Norman', 'Blanchardstown', { osm: 'Harvey Norman', type: 'shop/department_store', aliases: ['Harvey Normans', 'Harvey Norman Blanchardstown'], prior: 0.08 }],
  [26, 'Dominic Smith Electrical', 'Blanchardstown', { ...bc('dominic-smith-electrical'), aliases: ['Dominic Smith', 'Dominic Smiths'], prior: 0.01 }],
  [26, 'Three', 'Blanchardstown', { ...bc('three-store'), aliases: ['Three Store', 'Three Mobile', '3 Store', '3 Mobile'], prior: 0.04 }],
  [26, 'Vodafone', 'Blanchardstown', { ...bc('vodafone'), aliases: ['Vodafone Store', 'Vodafone Blanchardstown'], prior: 0.04 }],
  [26, 'Eir', 'Blanchardstown', { ...bc('eir'), aliases: ['Eir Store', 'Eircom'], prior: 0.02 }],
  [26, 'Sky', 'Blanchardstown', { ...bc('sky'), aliases: ['Sky Store', 'Sky Ireland'], prior: 0.01 }],
  [26, 'Pair Mobile', 'Blanchardstown', { ...bc('pair-mobile'), aliases: ['Pair'], prior: 0.01 }],
  [26, 'Apples and Berries', 'Blanchardstown', { ...bc('apples-and-berries'), aliases: ['Apples & Berries'], prior: 0.01 }],

  /* ---------------------------------------------------------------- Q27 Home & Garden */
  [27, "Woodie's", 'Blanchardstown', { at: [53.3960, -6.3929, 'way/4482130'], aliases: ['Woodies', 'Woodies DIY', "Woodie's DIY", "Woodie's Blanchardstown", 'Woodies Blanchardstown'], prior: 0.3 }],
  [27, 'Harvey Norman', 'Blanchardstown', { osm: 'Harvey Norman', type: 'shop/department_store', aliases: ['Harvey Normans', 'Harvey Norman Blanchardstown'], prior: 0.12 }],
  [27, 'Dunelm', 'Blanchardstown', { ...bc('dunelm'), aliases: ['Dunelm Blanchardstown'], prior: 0.06 }],
  [27, 'DFS', 'Blanchardstown', { osm: 'DFS', aliases: ['DFS Sofas', 'DFS Blanchardstown'], prior: 0.06 }],
  [27, 'EZ Living Furniture', 'Blanchardstown', { osm: 'EZ Living Furniture', aliases: ['EZ Living', 'Easy Living', 'EZ Living Interiors'], prior: 0.05 }],
  [27, 'JYSK', 'Blanchardstown', { osm: 'JYSK', aliases: ['Jysk', 'Jysk Blanchardstown'], prior: 0.05 }],
  [27, 'Home Store + More', 'Blanchardstown', { ...bc('home-store-more'), aliases: ['Home Store & More', 'Home Store and More', 'Homestore and More', 'Homestore & More', 'Homestore'], prior: 0.06 }],
  [27, 'Natuzzi Editions', 'Mulhuddart', { osm: 'Natuzzi', aliases: ['Natuzzi'], prior: 0.01 }],
  [27, 'Des Kelly Interiors', 'Blanchardstown', { osm: 'Des Kelly Interiors', aliases: ['Des Kelly', 'Des Kelly Carpets', 'Des Kellys'], prior: 0.02 }],
  [27, "Hickey's Home Focus", 'Mulhuddart', { osm: "Home Focus at Hickey's", aliases: ["Home Focus at Hickey's", 'Home Focus', 'Hickeys Home Focus'], prior: 0.02 }],
  [27, 'Dreams', 'Blanchardstown', { osm: 'Dreams/Sofatime', aliases: ['Dreams Beds', 'Sofatime', 'Dreams Sofatime', 'Dreams/Sofatime'], prior: 0.01 }],
  [27, 'Halfords', 'Blanchardstown', { ...bc('halfords'), aliases: ['Halfords Blanchardstown'], prior: 0.02 }],

  /* ---------------------------------------------------------------- Q28 Public Services */
  [28, 'Blanchardstown Garda Station', 'Blanchardstown Village', { osm: 'Blanchardstown Garda Station', aliases: ['Blanchardstown Gardaí', 'Blanch Garda Station', 'Garda Station', 'The Garda Station', 'Blanchardstown Police Station', 'Garda Station Blanchardstown'], prior: 0.35 }],
  [28, 'Blanchardstown Fire Station', 'Blanchardstown', { osm: 'Blanchardstown Fire Station', aliases: ['Fire Station', 'The Fire Station', 'Dublin Fire Brigade Blanchardstown', 'DFB Blanchardstown', 'Blanch Fire Station', 'Number 9 Station', 'Snugborough Road Fire Station'], prior: 0.2 }],
  [28, 'Fingal County Council Civic Offices', 'Blanchardstown', { osm: 'Fingal County Council Civic Offices', aliases: ['Civic Offices', 'Blanchardstown Civic Offices', 'Fingal County Council', 'Fingal Civic Offices', 'Civic Centre', 'Blanchardstown Civic Centre', 'County Council Offices', 'Fingal County Council Blanchardstown'], abbr: ['FCC'], prior: 0.12 }],
  [28, 'Blanchardstown Courthouse', 'Blanchardstown', { osm: 'Blachardstown Courthouse', aliases: ['Blanchardstown District Court', 'Blanchardstown Court', 'Courthouse', 'District Court', 'Blanch Court'], prior: 0.06 }],
  [28, 'Intreo Centre Blanchardstown', 'Blanchardstown', { osm: 'Intreo', type: 'office/government', aliases: ['Intreo', 'Intreo Blanchardstown', 'Blanchardstown Intreo', 'Social Welfare Office', 'Blanchardstown Social Welfare Office', 'Dole Office', 'The Dole Office', 'Westend House'], prior: 0.08 }],
  [28, 'Blanchardstown Citizens Information Centre', 'Blanchardstown', { web: 'https://www.housingagency.ie/housing-information/homeless-services/homeless-directory/services/blanchardstown-citizens', ll: [53.3912, -6.3845], aliases: ['Citizens Information', 'Citizens Information Centre', 'Blanchardstown CIC', 'D15 Citizens Information'], abbr: ['CIC'], prior: 0.03 }],
  [28, 'Blanchardstown Library', 'Blanchardstown', { web: 'https://data.fingal.ie/datasets/4622511a2b1946cea59afd4a8427f03f_0', ll: [53.39076, -6.39113], aliases: ['Blanchardstown Public Library', 'Blanch Library', 'The Library', 'Library'], prior: 0.06 }],
  [28, 'Blanchardstown Post Office', 'Blanchardstown Village', { osm: 'Blanchardstown Post Office', aliases: ['Post Office', 'The Post Office', 'Blanchardstown Village Post Office', 'An Post Blanchardstown'], prior: 0.05 }],

  /* ---------------------------------------------------------------- Q29 Sports Venues */
  [29, 'Sport Ireland Campus', 'Abbotstown', { osm: 'Sport Ireland Campus', aliases: ['National Sports Campus', 'Sports Campus Ireland', 'Abbotstown', 'Abbotstown Sports Campus', 'The Sports Campus', 'Sport Ireland National Sports Campus'], prior: 0.25 }],
  [29, 'National Aquatic Centre', 'Abbotstown', { osm: 'National Aquatic Centre', aliases: ['NAC', 'Aquatic Centre', 'Sport Ireland National Aquatic Centre', 'The Aquatic Centre', 'National Aquatic Centre Blanchardstown'], prior: 0.25 }],
  [29, 'National Indoor Arena', 'Abbotstown', { osm: 'National Indoor Arena', aliases: ['Sport Ireland National Indoor Arena', 'Indoor Arena', 'The National Indoor Arena'], abbr: ['NIA'], prior: 0.12 }],
  [29, 'National Horse Sport Arena', 'Abbotstown', { web: 'https://en.wikipedia.org/wiki/National_Sports_Campus', ll: [53.3966, -6.3615], aliases: ['Horse Sport Arena', 'National Equestrian Arena', 'National Horse Sport Arena Abbotstown'], prior: 0.03 }],
  [29, 'FAI Headquarters', 'Abbotstown', { at: [53.3954, -6.3555, 'relation/3049171'], aliases: ['Football Association of Ireland', 'FAI', 'FAI HQ', 'FAI National Training Centre', 'FAI Abbotstown', 'FAI National Training Centre Abbotstown'], prior: 0.08 }],
  [29, 'GAA National Games Development Centre', 'Abbotstown', { osm: 'GAA National Games Development Centre', aliases: ['GAA National Games Centre', 'National Games Development Centre', 'GAA Centre Abbotstown', 'GAA Abbotstown'], abbr: ['NGDC'], prior: 0.04 }],
  [29, 'Russell Park', 'Castleknock', { at: [53.3763, -6.3521, 'way/146980119'], aliases: ['Russell Park Castleknock'], prior: 0.02 }],
  [29, 'Somerton Park', 'Castleknock', { at: [53.3647, -6.3867, 'way/273359546'], aliases: ['Somerton'], prior: 0.02 }],
  [29, 'Coolmine Sports Complex', 'Coolmine', { osm: 'Coolmine Sports Complex', aliases: ['Coolmine Sports Centre', 'Coolmine Leisure Centre'], prior: 0.04 }],
  [29, 'Corduff Sports Centre', 'Corduff', { fcc: [53.39968, -6.37744], src: 'https://data.fingal.ie/datasets/ee0d534ff3cd4a7187fc5bc7699dc8e6_0', aliases: ['Corduff Sports Hall'], prior: 0.02 }],
  [29, 'Leisureplex Blanchardstown', 'Blanchardstown', { osm: 'Leisureplex', aliases: ['Leisureplex', 'Leisure Plex', 'Leisureplex Bowling'], prior: 0.04 }],
];

const build = (bankCentroids = {}) => buildFrom(LIST, bankCentroids);
module.exports = { build, LIST };
