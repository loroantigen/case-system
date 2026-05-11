import React, { useState, useEffect, useRef } from "react";
import {
  onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut
} from "firebase/auth";
import {
  collection, addDoc, getDocs, updateDoc,
  doc, getDoc, setDoc, deleteDoc, query, where
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { DELIVERY_FACILITIES_CSV_DATA } from "./deliveryFacilitiesData"; // Add this

// ═══════════════════════════════════════════════════
//  CHOICE DATA
// ═══════════════════════════════════════════════════
const DISTRICTS = [
  { value: "district_1", label: "District 1" },
  { value: "district_2", label: "District 2" },
  { value: "district_3", label: "District 3" },
  { value: "district_4", label: "District 4" },
  { value: "district_5", label: "District 5" },
  { value: "district_6", label: "District 6" },
];

const HEALTH_CENTERS = [
  // D1
  { value:"bago_bantay_health_center", label:"Bago Bantay Health Center", district:"district_1", acronym:"BBHC" },
  { value:"bagong_pag-asa_health_center", label:"Bagong Pag-Asa Health Center", district:"district_1", acronym:"BPHC" },
  { value:"toro_hills_health_center", label:"Toro Hills Health Center", district:"district_1", acronym:"THHC" },
  { value:"balingasa_health_center", label:"Balingasa Health Center", district:"district_1", acronym:"BALHC" },
  { value:"project_7_health_center", label:"Project 7 Health Center", district:"district_1", acronym:"P7HC" },
  { value:"san_jose_health_center", label:"San Jose Health Center", district:"district_1", acronym:"SJHC" },
  { value:"san_francisco_health_center", label:"San Francisco Health Center", district:"district_1", acronym:"SFHC" },
  { value:"mercedes_de_joya_health_center", label:"Mercedes De Joya Health Center", district:"district_1", acronym:"MDJHC" },
  { value:"la_loma_health_center", label:"La Loma Health Center", district:"district_1", acronym:"LLHC" },
  { value:"san_antonio_health_center", label:"San Antonio Health Center", district:"district_1", acronym:"SAHC" },
  { value:"masambong_health_center", label:"Masambong Health Center", district:"district_1", acronym:"MSHC" },
  { value:"project_6_health_center", label:"Project 6 Health Center", district:"district_1", acronym:"P6HC" },
  { value:"paltok_health_center", label:"Paltok Health Center", district:"district_1", acronym:"PALHC" },
  { value:"san_francisco_lying_in_clinic", label:"San Francisco Lying-in-Clinic", district:"district_1", acronym:"SFLIC" },
  // D2
  { value:"bagong_silangan_health_center", label:"Bagong Silangan Health Center", district:"district_2", acronym:"BSHC" },
  { value:"batasan_annex_health_center", label:"Batasan Annex Health Center", district:"district_2", acronym:"BATHC-A" },
  { value:"batasan_hills_super_health_center", label:"Batasan Hills Super Health Center", district:"district_2", acronym:"BHSHC" },
  { value:"commonwealth_health_center", label:"Commonwealth Health Center", district:"district_2", acronym:"CWHC" },
  { value:"dona_nicasia_health_center", label:"Dona Nicasia Health Center", district:"district_2", acronym:"DNHC" },
  { value:"national_government_health_center", label:"National Government Health Center", district:"district_2", acronym:"NGHC" },
  { value:"betty_go_health_center", label:"Betty Go Health Center", district:"district_2", acronym:"BGHC" },
  { value:"holy_spirit_health_center", label:"Holy Spirit Health Center", district:"district_2", acronym:"HSHC" },
  { value:"veterans_health_center", label:"Veterans Health Center", district:"district_2", acronym:"VHRC" },
  { value:"lupang_pangako_health_center", label:"Lupang Pangako Health Center", district:"district_2", acronym:"LPHC" },
  { value:"payatas_a_health_center", label:"Payatas A Health Center", district:"district_2", acronym:"PAHC-A" },
  { value:"payatas_b_health_center", label:"Payatas B Health Center", district:"district_2", acronym:"PAHC-B" },
  { value:"payatas_super_health_center", label:"Payatas Super Health Center", district:"district_2", acronym:"PSHC" },
  { value:"batasan_hills_lying_in_clinic", label:"Batasan Hills Lying-in-Clinic", district:"district_2", acronym:"BHLIC" },
  { value:"betty_go_belmonte_lying_in_clinic", label:"Betty Go Belmonte Lying-in-Clinic", district:"district_2", acronym:"BGBLIC" },
  { value:"national_government_center_lying_in_clinic", label:"National Gov't Center Lying-in Clinic", district:"district_2", acronym:"NGCLIC" },
  { value:"bagong_silangan_lying_in_clinic", label:"Bagong Silangan Lying-in-Clinic", district:"district_2", acronym:"BSLIC" },
  { value:"payatas_lying_in_clinic", label:"Payatas Lying-in-Clinic", district:"district_2", acronym:"PALIC" },
  // D3
  { value:"e_rodriguez_health_center", label:"E Rodriguez Health Center", district:"district_3", acronym:"ERHC" },
  { value:"libis_health_center", label:"Libis Health Center", district:"district_3", acronym:"LIBHC" },
  { value:"project_4_health_center", label:"Project 4 Health Center", district:"district_3", acronym:"P4HC" },
  { value:"old_balara_health_center_main", label:"Old Balara Health Center Main", district:"district_3", acronym:"OBHC-M" },
  { value:"old_balara_health_center_annex", label:"Old Balara Health Center Annex", district:"district_3", acronym:"OBHC-A" },
  { value:"pansol_health_center", label:"Pansol Health Center", district:"district_3", acronym:"PANHC" },
  { value:"murphy_super_health_center", label:"Murphy Super Health Center", district:"district_3", acronym:"MUSHC" },
  { value:"socorro_health_center", label:"Socorro Health Center", district:"district_3", acronym:"SOCHC" },
  { value:"ermin_garcia_health_center", label:"Ermin Garcia Health Center", district:"district_3", acronym:"EGHC" },
  { value:"escopa_health_center", label:"Escopa Health Center", district:"district_3", acronym:"ESCHC" },
  { value:"murphy_lying_in_clinic", label:"Murphy Lying-in-Clinic", district:"district_3", acronym:"MULIC" },
  // D4
  { value:"san_vicente_health_center", label:"San Vicente Health Center", district:"district_4", acronym:"SVHC" },
  { value:"roxas_health_center", label:"Roxas Health Center", district:"district_4", acronym:"ROXHC" },
  { value:"kamuning_super_health_center", label:"Kamuning Super Health Center", district:"district_4", acronym:"KSHC" },
  { value:"galas_health_center", label:"Galas Health Center", district:"district_4", acronym:"GALHC" },
  { value:"kalayaan_health_center", label:"Kalayaan Health Center", district:"district_4", acronym:"KAHC" },
  { value:"pinyahan_health_center", label:"Pinyahan Health Center", district:"district_4", acronym:"PINHC" },
  { value:"bernardo_health_center", label:"Bernardo Health Center", district:"district_4", acronym:"BERHC" },
  { value:"tatalon_health_center", label:"Tatalon Health Center", district:"district_4", acronym:"TATHC" },
  { value:"krus_na_ligas_health_center", label:"Krus Na Ligas Health Center", district:"district_4", acronym:"KNLHC" },
  { value:"cubao_health_center", label:"Cubao Health Center", district:"district_4", acronym:"CUBHC" },
  { value:"kamuning_lying_in_clinic", label:"Kamuning Lying-in-Clinic", district:"district_4", acronym:"KAMLIC" },
  // D5
  { value:"bagbag_health_center", label:"Bagbag Health Center", district:"district_5", acronym:"BAGHC" },
  { value:"capri_health_center", label:"Capri Health Center", district:"district_5", acronym:"CAPHC" },
  { value:"fairview_health_center", label:"Fairview Health Center", district:"district_5", acronym:"FVHC" },
  { value:"kaligayahan_health_center", label:"Kaligayahan Health Center", district:"district_5", acronym:"KAGHC" },
  { value:"nagkaisang_nayon_health_center", label:"Nagkaisang Nayon Health Center", district:"district_5", acronym:"NNHC" },
  { value:"north_fairview_health_center", label:"North Fairview Health Center", district:"district_5", acronym:"NFHC" },
  { value:"greater_lagro_health_center", label:"Greater Lagro Health Center", district:"district_5", acronym:"GLHC" },
  { value:"san_bartolome_health_center", label:"San Bartolome Health Center", district:"district_5", acronym:"SBHC" },
  { value:"gulod_health_center", label:"Gulod Health Center", district:"district_5", acronym:"GULHC" },
  { value:"arsenia_maximo_de_jesus_health_center", label:"Arsenia Maximo De Jesus Health Center", district:"district_5", acronym:"AMDJHC" },
  { value:"maligaya_health_center", label:"Maligaya Health Center", district:"district_5", acronym:"MALHC" },
  { value:"sta_lucia_health_center", label:"Sta. Lucia Health Center", district:"district_5", acronym:"SLHC" },
  { value:"arsenia_de_jesus_maximo_lying_in_clinic", label:"Arsenia de Jesus Maximo Lying-in-Clinic", district:"district_5", acronym:"ADJMLIC" },
  { value:"sta_lucia_lying_in_clinic", label:"Sta. Lucia Lying-in-Clinic", district:"district_5", acronym:"SLLIC" },
  // D6
  { value:"apolonio_samson_health_center", label:"Apolonio Samson Health Center", district:"district_6", acronym:"ASHC" },
  { value:"wenceslao_dela_paz_health_center", label:"Wenceslao Dela Paz Health Center", district:"district_6", acronym:"WDPHC" },
  { value:"mh_pedro_health_center", label:"MH Pedro Health Center", district:"district_6", acronym:"MHPHC" },
  { value:"sangandaan_health_center", label:"Sangandaan Health Center", district:"district_6", acronym:"SANHC" },
  { value:"sauyo_health_center", label:"Sauyo Health Center", district:"district_6", acronym:"SAUHC" },
  { value:"tandang_sora_health_center", label:"Tandang Sora Health Center", district:"district_6", acronym:"TSHC" },
  { value:"banlat_health_center", label:"Banlat Health Center", district:"district_6", acronym:"BANLHC" },
  { value:"melchora_aquino_health_center", label:"Melchora Aquino Health Center", district:"district_6", acronym:"MAHC" },
  { value:"baesa_health_center", label:"Baesa Health Center", district:"district_6", acronym:"BAEHC" },
];

// Barangays by district
const QC_BARANGAYS = [
  // District 1
  { value:"alicia", label:"Alicia", district:"district_1" },
  { value:"bagong_pag_asa", label:"Bagong Pag-Asa", district:"district_1" },
  { value:"bahay_toro", label:"Bahay Toro", district:"district_1" },
  { value:"balingasa", label:"Balingasa", district:"district_1" },
  { value:"bungad", label:"Bungad", district:"district_1" },
  { value:"damar", label:"Damar", district:"district_1" },
  { value:"damayan", label:"Damayan", district:"district_1" },
  { value:"del_monte", label:"Del Monte", district:"district_1" },
  { value:"katipunan", label:"Katipunan", district:"district_1" },
  { value:"lourdes", label:"Lourdes", district:"district_1" },
  { value:"maharlika", label:"Maharlika", district:"district_1" },
  { value:"manresa", label:"Manresa", district:"district_1" },
  { value:"mariblo", label:"Mariblo", district:"district_1" },
  { value:"masambong", label:"Masambong", district:"district_1" },
  { value:"n_s__amoranto__gintong_silahis", label:"N.S. Amoranto (Gintong Silahis)", district:"district_1" },
  { value:"nayong_kanluran", label:"Nayong Kanluran", district:"district_1" },
  { value:"paang_bundok", label:"Paang Bundok", district:"district_1" },
  { value:"pag_ibig_sa_nayon", label:"Pag-Ibig Sa Nayon", district:"district_1" },
  { value:"paltok", label:"Paltok", district:"district_1" },
  { value:"paraiso", label:"Paraiso", district:"district_1" },
  { value:"phil_am", label:"Phil-Am", district:"district_1" },
  { value:"project_6", label:"Project 6", district:"district_1" },
  { value:"ramon_magsaysay", label:"Ramon Magsaysay", district:"district_1" },
  { value:"saint_peter", label:"Saint Peter", district:"district_1" },
  { value:"salvacion", label:"Salvacion", district:"district_1" },
  { value:"san_antonio", label:"San Antonio", district:"district_1" },
  { value:"san_isidro_labrador", label:"San Isidro Labrador", district:"district_1" },
  { value:"san_jose", label:"San Jose", district:"district_1" },
  { value:"santa_cruz", label:"Santa Cruz", district:"district_1" },
  { value:"santa_teresita", label:"Santa Teresita", district:"district_1" },
  { value:"santo_cristo", label:"Santo Cristo", district:"district_1" },
  { value:"santo_domingo", label:"Santo Domingo", district:"district_1" },
  { value:"sienna", label:"Sienna", district:"district_1" },
  { value:"talayan", label:"Talayan", district:"district_1" },
  { value:"vasra", label:"Vasra", district:"district_1" },
  { value:"veterans_village", label:"Veterans Village", district:"district_1" },
  { value:"west_triangle", label:"West Triangle", district:"district_1" },
  // District 2
  { value:"bagong_silangan", label:"Bagong Silangan", district:"district_2" },
  { value:"batasan_hills", label:"Batasan Hills", district:"district_2" },
  { value:"commonwealth", label:"Commonwealth", district:"district_2" },
  { value:"holy_spirit", label:"Holy Spirit", district:"district_2" },
  { value:"payatas", label:"Payatas", district:"district_2" },
  // District 3
  { value:"amihan", label:"Amihan", district:"district_3" },
  { value:"bagumbayan", label:"Bagumbayan", district:"district_3" },
  { value:"bagumbuhay", label:"Bagumbuhay", district:"district_3" },
  { value:"bayanihan", label:"Bayanihan", district:"district_3" },
  { value:"blue_ridge_a", label:"Blue Ridge A", district:"district_3" },
  { value:"blue_ridge_b", label:"Blue Ridge B", district:"district_3" },
  { value:"camp_aguinaldo", label:"Camp Aguinaldo", district:"district_3" },
  { value:"claro", label:"Claro", district:"district_3" },
  { value:"dioquino_zobel", label:"Dioquino Zobel", district:"district_3" },
  { value:"duyan_duyan", label:"Duyan-Duyan", district:"district_3" },
  { value:"e__rodriguez", label:"E. Rodriguez", district:"district_3" },
  { value:"east_kamias", label:"East Kamias", district:"district_3" },
  { value:"escopa_i", label:"Escopa I", district:"district_3" },
  { value:"escopa_ii", label:"Escopa II", district:"district_3" },
  { value:"escopa_iii", label:"Escopa III", district:"district_3" },
  { value:"escopa_iv", label:"Escopa IV", district:"district_3" },
  { value:"libis", label:"Libis", district:"district_3" },
  { value:"loyola_heights", label:"Loyola Heights", district:"district_3" },
  { value:"mangga", label:"Mangga", district:"district_3" },
  { value:"marilag", label:"Marilag", district:"district_3" },
  { value:"masagana", label:"Masagana", district:"district_3" },
  { value:"matandang_balara", label:"Matandang Balara", district:"district_3" },
  { value:"milagrosa", label:"Milagrosa", district:"district_3" },
  { value:"pansol", label:"Pansol", district:"district_3" },
  { value:"quirino_2_a", label:"Quirino 2-A", district:"district_3" },
  { value:"quirino_2_b", label:"Quirino 2-B", district:"district_3" },
  { value:"quirino_2_c", label:"Quirino 2-C", district:"district_3" },
  { value:"quirino_3_a", label:"Quirino 3-A", district:"district_3" },
  { value:"saint_ignatius", label:"Saint Ignatius", district:"district_3" },
  { value:"san_roque", label:"San Roque", district:"district_3" },
  { value:"silangan", label:"Silangan", district:"district_3" },
  { value:"socorro", label:"Socorro", district:"district_3" },
  { value:"tagumpay", label:"Tagumpay", district:"district_3" },
  { value:"ugong_norte", label:"Ugong Norte", district:"district_3" },
  { value:"villa_maria_clara", label:"Villa Maria Clara", district:"district_3" },
  { value:"west_kamias", label:"West Kamias", district:"district_3" },
  { value:"white_plains", label:"White Plains", district:"district_3" },
  // District 4
  { value:"bagong_lipunan_ng_crame", label:"Bagong Lipunan Ng Crame", district:"district_4" },
  { value:"botocan", label:"Botocan", district:"district_4" },
  { value:"central", label:"Central", district:"district_4" },
  { value:"damayang_lagi", label:"Damayang Lagi", district:"district_4" },
  { value:"don_manuel", label:"Don Manuel", district:"district_4" },
  { value:"do_a_aurora", label:"Doña Aurora", district:"district_4" },
  { value:"do_a_imelda", label:"Doña Imelda", district:"district_4" },
  { value:"do_a_josefa", label:"Doña Josefa", district:"district_4" },
  { value:"horseshoe", label:"Horseshoe", district:"district_4" },
  { value:"immaculate_concepcion", label:"Immaculate Concepcion", district:"district_4" },
  { value:"kalusugan", label:"Kalusugan", district:"district_4" },
  { value:"kamuning", label:"Kamuning", district:"district_4" },
  { value:"kaunlaran", label:"Kaunlaran", district:"district_4" },
  { value:"kristong_hari", label:"Kristong Hari", district:"district_4" },
  { value:"krus_na_ligas", label:"Krus Na Ligas", district:"district_4" },
  { value:"laging_handa", label:"Laging Handa", district:"district_4" },
  { value:"malaya", label:"Malaya", district:"district_4" },
  { value:"mariana", label:"Mariana", district:"district_4" },
  { value:"obrero", label:"Obrero", district:"district_4" },
  { value:"old_capitol_site", label:"Old Capitol Site", district:"district_4" },
  { value:"paligsahan", label:"Paligsahan", district:"district_4" },
  { value:"pinagkaisahan", label:"Pinagkaisahan", district:"district_4" },
  { value:"pinyahan", label:"Pinyahan", district:"district_4" },
  { value:"roxas", label:"Roxas", district:"district_4" },
  { value:"sacred_heart", label:"Sacred Heart", district:"district_4" },
  { value:"san_isidro", label:"San Isidro", district:"district_4" },
  { value:"san_martin_de_porres", label:"San Martin De Porres", district:"district_4" },
  { value:"san_vicente", label:"San Vicente", district:"district_4" },
  { value:"santo_ni_o", label:"Santo Niño", district:"district_4" },
  { value:"santol", label:"Santol", district:"district_4" },
  { value:"sikatuna_village", label:"Sikatuna Village", district:"district_4" },
  { value:"south_triangle", label:"South Triangle", district:"district_4" },
  { value:"tatalon", label:"Tatalon", district:"district_4" },
  { value:"teachers_village_east", label:"Teachers Village East", district:"district_4" },
  { value:"teachers_village_west", label:"Teachers Village West", district:"district_4" },
  { value:"u_p__campus", label:"U.P. Campus", district:"district_4" },
  { value:"u_p__village", label:"U.P. Village", district:"district_4" },
  { value:"valencia", label:"Valencia", district:"district_4" },
  // District 5
  { value:"bagbag", label:"Bagbag", district:"district_5" },
  { value:"capri", label:"Capri", district:"district_5" },
  { value:"fairview", label:"Fairview", district:"district_5" },
  { value:"greater_lagro", label:"Greater Lagro", district:"district_5" },
  { value:"gulod", label:"Gulod", district:"district_5" },
  { value:"kaligayahan", label:"Kaligayahan", district:"district_5" },
  { value:"nagkaisang_nayon", label:"Nagkaisang Nayon", district:"district_5" },
  { value:"north_fairview", label:"North Fairview", district:"district_5" },
  { value:"novaliches_proper", label:"Novaliches Proper", district:"district_5" },
  { value:"pasong_putik_proper", label:"Pasong Putik Proper", district:"district_5" },
  { value:"san_agustin", label:"San Agustin", district:"district_5" },
  { value:"san_bartolome", label:"San Bartolome", district:"district_5" },
  { value:"santa_lucia", label:"Santa Lucia", district:"district_5" },
  { value:"santa_monica", label:"Santa Monica", district:"district_5" },
  // District 6
  { value:"apolonio_samson", label:"Apolonio Samson", district:"district_6" },
  { value:"baesa", label:"Baesa", district:"district_6" },
  { value:"balong_bato", label:"Balong Bato", district:"district_6" },
  { value:"culiat", label:"Culiat", district:"district_6" },
  { value:"new_era__constitution_hills", label:"New Era (Constitution Hills)", district:"district_6" },
  { value:"pasong_tamo", label:"Pasong Tamo", district:"district_6" },
  { value:"sangandaan", label:"Sangandaan", district:"district_6" },
  { value:"sauyo", label:"Sauyo", district:"district_6" },
  { value:"talipapa", label:"Talipapa", district:"district_6" },
  { value:"tandang_sora", label:"Tandang Sora", district:"district_6" },
  { value:"unang_sigaw", label:"Unang Sigaw", district:"district_6" },
];

const POSITIONS = [
  { value:"physician", label:"Physician" },
  { value:"midwife", label:"Midwife" },
  { value:"nurse", label:"Nurse" },
  { value:"encoder", label:"Encoder" },
  { value:"others", label:"Others" },
];

const REPORT_CLASSIFICATIONS = [
  { value:"transferred_in", label:"Trans-In (Transferred In)" },
  { value:"hc_detected", label:"Walk-in" },
  { value:"walk_in_postpartum", label:"Walk-in (Post-partum)" },
  { value:"community_detected", label:"Outreach (Community Detected)" },
];

const RELIGIONS = [
  { value:"roman_catholic", label:"Roman Catholic" },
  { value:"iglesia_ni_cristo", label:"Iglesia ni Cristo" },
  { value:"born_again_christian", label:"Born Again Christian" },
  { value:"jehovah_s_witnesses", label:"Jehovah's Witnesses" },
  { value:"seventh_day_adventist", label:"Seventh-day Adventist" },
  { value:"baptist", label:"Baptist" },
  { value:"islam", label:"Islam" },
  { value:"others", label:"Others" },
];

const EDUCATIONAL_ATTAINMENT = [
  { value:"no_formal_education", label:"No Formal Education" },
  { value:"elementary", label:"Elementary" },
  { value:"high_school", label:"High School / Junior HS" },
  { value:"senior_high_school", label:"Senior High School" },
  { value:"vocational", label:"Vocational / Technical" },
  { value:"college", label:"College" },
  { value:"post_graduate", label:"Post Graduate" },
];

const EDUCATIONAL_LEVELS = [
  { value:"grade_1", label:"Grade 1" },{ value:"grade_2", label:"Grade 2" },
  { value:"grade_3", label:"Grade 3" },{ value:"grade_4", label:"Grade 4" },
  { value:"grade_5", label:"Grade 5" },{ value:"grade_6", label:"Grade 6" },
  { value:"grade_7", label:"Grade 7 / 1st Year HS" },{ value:"grade_8", label:"Grade 8 / 2nd Year HS" },
  { value:"grade_9", label:"Grade 9 / 3rd Year HS" },{ value:"grade_10", label:"Grade 10 / 4th Year HS" },
  { value:"grade_11", label:"Grade 11 SHS" },{ value:"grade_12", label:"Grade 12 SHS" },
  { value:"1st_year_college", label:"1st Year College" },{ value:"2nd_year_college", label:"2nd Year College" },
  { value:"3rd_year_college", label:"3rd Year College" },{ value:"4th_year_college", label:"4th Year College" },
];

const SOCIO_ECONOMICS = [
  { value:"nhts", label:"NHTS (4Ps Beneficiary)" },
  { value:"non_nhts", label:"Non-NHTS" },
];

const PRENATAL_OPTIONS = [
  { value:"1st_pncu", label:"1st Check-Up" },{ value:"2nd_pncu", label:"2nd Check-Up" },
  { value:"3rd_pncu", label:"3rd Check-Up" },{ value:"4th_pncu", label:"4th Check-Up" },
  { value:"5th_pncu", label:"5th Check-Up" },{ value:"6th_pncu", label:"6th Check-Up" },
  { value:"7th_pncu", label:"7th Check-Up" },{ value:"8th_pncu", label:"8th Check-Up" },
  { value:"no_pncu", label:"No Pre-Natal Check-Up" },
];

const FULL_PRE_TERM = [
  { value:"full_term", label:"Full Term (≥37 weeks)" },
  { value:"preterm", label:"Pre-Term (<37 weeks)" },
];

const TYPE_OF_DELIVERY = [
  { value:"normal_spontaneous_delivery", label:"Normal Spontaneous Delivery (NSD)" },
  { value:"caesarean_section", label:"Caesarean Section (CS)" },
  { value:"forceps", label:"Forceps-Assisted" },
  { value:"vacuum", label:"Vacuum-Assisted" },
  { value:"others", label:"Others" },
];

const CHILD_BORN_OPTIONS = [
  { value:"single_child", label:"Single" },
  { value:"twins", label:"Twins" },
  { value:"triplets", label:"Triplets" },
];

const SEX_OPTIONS = [
  { value:"male", label:"Male" },
  { value:"female", label:"Female" },
];

const FACILITY_TYPES = [
  { value:"health_facility", label:"Health Facility" },
  { value:"non_health_facility", label:"Non-Health Facility" },
];

const HEALTH_FACILITY_TYPES = [
  { value:"hospital", label:"Hospital" },
  { value:"birthing_home", label:"Birthing Home" },
  { value:"lying_in_clinic", label:"Lying-in Clinic" },
  { value:"rural_health_unit", label:"Rural Health Unit" },
  { value:"health_center", label:"Health Center" },
  { value:"others", label:"Others" },
];

const OWNERSHIP_TYPES = [
  { value:"public", label:"Public / Government" },
  { value:"private", label:"Private" },
];

const NON_HF_TYPES = [
  { value:"home", label:"Home" },
  { value:"others", label:"Others" },
];

const ATTENDANT_HEALTH_POSITIONS = [
  { value:"obgyne", label:"OB-GYN" },
  { value:"physician", label:"Physician" },
  { value:"midwife", label:"Midwife" },
  { value:"nurse", label:"Nurse" },
  { value:"other_health_facility", label:"Others" },
];

const ATTENDANT_NON_HEALTH_POSITIONS = [
  { value:"hilot", label:"Hilot / Traditional Birth Attendant" },
  { value:"relative", label:"Relative" },
  { value:"other_non_health_facility", label:"Others" },
];

const POSTPARTUM_OPTIONS = [
  { value:"w_24hrs", label:"Within 24 Hours" },
  { value:"3rd_day", label:"3rd Day After Delivery" },
  { value:"7th_14th_day", label:"7th–14th Day After Delivery" },
  { value:"6th_weeks", label:"6th Week After Delivery" },
  { value:"not_PPCU", label:"No Post-Partum Check-Up" },
];

const AGE_GROUPS = [
  "Age < 10", "Age 10–14", "Age 15–19 (Adolescent)",
  "Age 20–30", "Age 31–40", "Age 41–50", "Age 51–60", "Age > 60",
];

// ═══════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════
const calcAge = (dob) => {
  if (!dob) return "";
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

const ageGroup = (age) => {
  if (age === "" || age === null) return "";
  if (age <= 9) return "Age < 10";
  if (age <= 14) return "Age 10–14";
  if (age <= 19) return "Age 15–19 (Adolescent)";
  if (age <= 30) return "Age 20–30";
  if (age <= 40) return "Age 31–40";
  if (age <= 50) return "Age 41–50";
  if (age <= 60) return "Age 51–60";
  return "Age > 60";
};

const lbl = (list, value) => {
  if (!value) return "—";
  if (Array.isArray(value)) {
    return value.map(v => { const f = list.find(x => x.value === v); return f ? f.label : v; }).join(", ") || "—";
  }
  const found = list.find(x => x.value === value);
  return found ? found.label : value || "—";
};

const fmt = (v) => (!v || v === "") ? "—" : v;

// ═══════════════════════════════════════════════════
//  FORM INPUT COMPONENTS
// ═══════════════════════════════════════════════════
const inp = "w-full border border-slate-200 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white";
const sel = "w-full border border-slate-200 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white";
const lbl_cls = "block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1";

const Field = ({ label, children, required, hint }) => (
  <div>
    <label className={lbl_cls}>{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
    {children}
    {hint && <p className="text-[10px] text-slate-400 mt-1 italic">{hint}</p>}
  </div>
);

const SectionCard = ({ title, color = "blue", children }) => {
  const colors = {
    blue: "text-blue-700 border-blue-100 bg-blue-50",
    emerald: "text-emerald-700 border-emerald-100 bg-emerald-50",
    violet: "text-violet-700 border-violet-100 bg-violet-50",
    orange: "text-orange-700 border-orange-100 bg-orange-50",
    rose: "text-rose-700 border-rose-100 bg-rose-50",
    teal: "text-teal-700 border-teal-100 bg-teal-50",
    indigo: "text-indigo-700 border-indigo-100 bg-indigo-50",
    amber: "text-amber-700 border-amber-100 bg-amber-50",
    cyan: "text-cyan-700 border-cyan-100 bg-cyan-50",
  };
  return (
    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
      <div className={`px-6 py-3 border-b ${colors[color]}`}>
        <h3 className="font-black text-xs uppercase tracking-widest">{title}</h3>
      </div>
      <div className="p-6 space-y-4">{children}</div>
    </div>
  );
};

const YesNo = ({ label, value, onChange, required }) => (
  <Field label={label} required={required}>
    <div className="flex gap-3">
      {[{v:"yes",l:"Yes"},{v:"no",l:"No"}].map(opt => (
        <button key={opt.v} type="button"
          onClick={() => onChange(value === opt.v ? "" : opt.v)}
          className={`flex-1 py-2 rounded-xl border text-sm font-bold transition-all ${value === opt.v
            ? (opt.v === "yes" ? "bg-green-500 text-white border-green-500" : "bg-red-400 text-white border-red-400")
            : "border-slate-200 text-slate-500 hover:border-slate-300"}`}>
          {opt.l}
        </button>
      ))}
    </div>
  </Field>
);

const MultiCheck = ({ label, options, values = [], onChange }) => (
  <Field label={label}>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {options.map(opt => {
        const checked = values.includes(opt.value);
        return (
          <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold text-left transition-all ${checked
              ? "bg-blue-600 text-white border-blue-600"
              : "border-slate-200 text-slate-600 hover:border-blue-300"}`}>
            {checked ? "☑ " : "☐ "}{opt.label}
          </button>
        );
      })}
    </div>
  </Field>
);

const DR = ({ label, value }) => (
  <div className="py-2 border-b border-slate-50 last:border-0">
    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    <p className="text-sm font-semibold text-slate-700 mt-0.5">{fmt(value)}</p>
  </div>
);



// ═══════════════════════════════════════════════════
//  SEARCHABLE SELECT (for facility picker)
// ═══════════════════════════════════════════════════
function SearchableSelect({ options, value, onChange, placeholder, filterDistrict }) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const baseOptions = filterDistrict
    ? options.filter(o => o.district === filterDistrict)
    : options;

  const filtered = baseOptions.filter(o =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const selected = options.find(o => o.value === value);

  return (
    <div ref={ref} className="relative">
      <input
        className={inp}
        placeholder={placeholder || "Type to search facility..."}
        value={open ? search : (selected?.label || "")}
        onFocus={() => { setOpen(true); setSearch(""); }}
        onChange={e => { setSearch(e.target.value); setOpen(true); }}
        autoComplete="off"
      />
      {open && (
        <div className="absolute z-50 w-full bg-white border border-slate-200 rounded-xl shadow-2xl mt-1 max-h-52 overflow-y-auto">
          {filtered.length > 0 ? filtered.map(o => (
            <div key={o.value}
              className="px-4 py-2.5 text-sm hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-0"
              onMouseDown={() => { onChange(o.value); setOpen(false); setSearch(""); }}>
              <span className="font-semibold text-slate-800">{o.label}</span>
              {o.district && (
                <span className="ml-2 text-[10px] font-bold text-slate-400 uppercase">
                  {DISTRICTS.find(d => d.value === o.district)?.label}
                </span>
              )}
            </div>
          )) : (
            <div className="px-4 py-3 text-sm text-slate-400 italic">No facilities found</div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════
//  INITIAL FORM STATE
// ═══════════════════════════════════════════════════
const buildInitialForm = () => ({
  district_no_reporting_facility: "", facility_name: "", Position: "",
  name_of_reporting_individual: "",
  reporting_classification: "hc_detected", previous_facility: "",
  family_serial: "", mothers_qcid: "", mothers_qcid_no: "",
  mothers_philhealth: "", mothers_philhealth_no: "",
  mothers_last_name: "", mothers_first_name: "", mothers_middle_name: "",
  mothers_contact_no: "",
  mothers_citizenship: "", mothers_citizenship_others: "",
  mothers_religion: "", mothers_religion_others: "",
  mothers_city_address: "", mothers_city_address_others: "",
  mothers_district_address: "", mothers_barangay_address: "",
  mothers_streetname_address: "", mothers_house_no: "",
  mothers_birth_date: "", mothers_age: "",
  mothers_socio_economics: "",
  mother_is_currently_work: "", mothers_occupation: "",
  mothers_company_name: "", mothers_company_address: "",
  mothers_educational_attainment: "",
  mother_is_currently_studying: "", mothers_educational_level: "",
  mothers_school_type: "", mothers_school_name: "", mothers_school_address: "",
  mothers_gravida: "", mothers_parity: "",
  is_there_an_identified_father: "",
  fathers_qcid: "", fathers_qcid_no: "",
  fathers_philhealth: "", fathers_philhealth_no: "",
  fathers_last_name: "", fathers_first_name: "", fathers_middle_name: "", fathers_suffix: "",
  fathers_religion: "", if_fathers_religion_is_others: "",
  fathers_address_same_as_mothers: "", fathers_city_address: "", fathers_city_address_others: "",
  fathers_birth_date: "", fathers_socio_economic: "",
  fathers_is_currently_work: "", fathers_occupation: "",
  fathers_company_name: "", fathers_company_address: "",
  fathers_educational_attainment: "",
  father_is_currently_studying: "", fathers_educational_level: "",
  prenatal_checkup_count: [],
  date_of_1st_pncu: "", date_of_2nd_pncu: "", date_of_3rd_pncu: "", date_of_4th_pncu: "",
  date_of_5th_pncu: "", date_of_6th_pncu: "", date_of_7th_pncu: "", date_of_8th_pncu: "",
  if_no_prenatal_checkup_reasons: "",
  full_pre_term: "", date_of_delivery: "", time_of_delivery: "", type_of_delivery: "",
  how_many_child_born: "",
  childs_last_name: "", childs_first_name: "", childs_middle_name: "", childs_suffix: "", childs_sex: "", childs_weight_grams: "",
  childs_last_name2: "", childs_first_name2: "", childs_middle_name2: "", childs_suffix2: "", childs_sex2: "", childs_weight_grams2: "",
  childs_last_name3: "", childs_first_name3: "", childs_middle_name3: "", childs_suffix3: "", childs_sex3: "", childs_weight_grams3: "",
  facility_information: "",
  health_facility_type: "", health_facility_ownership: "",
  health_facility_city_address: "", name_of_health_facility: "",
  non_health_facility_nhf_type: "",
  birthing_attendant_name: "",
  birth_attendant_position_health_facility: "",
  birth_attendant_non_position_health_facility: "",
  if_birth_attendant_position_others_specify: "",
  postpartum_checkup: [],
  date_of_post_partum_within_24_hrs: "", date_of_post_partum_3rd_after_delivery: "",
  date_of_post_partum_7_14_after_delivery: "", date_of_post_partum_6thweeks_after_delivery: "",
  get_hc_site: "", case_id: "",
});

// ═══════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [mode, setMode] = useState("login");
  const [page, setPage] = useState("add");
  const [search, setSearch] = useState("");
  const [cases, setCases] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [viewingCase, setViewingCase] = useState(null);

  // Admin sub-tabs
  const [adminSubTab, setAdminSubTab] = useState("users"); // "users" | "facilities"

  // Health facilities from Firestore (admin-added extras)
  const [healthFacilitiesDB, setHealthFacilitiesDB] = useState([]);
  const [newFacility, setNewFacility] = useState({ label: "", district: "", acronym: "" });

  // Role editing per user in admin panel
  const [roleEdits, setRoleEdits] = useState({});

  // Dashboard filters
  const [dashAgeGroup, setDashAgeGroup] = useState("");
  const [dashBarangay, setDashBarangay] = useState("");
  const [dashHC, setDashHC] = useState("");


  // Near healthFacilitiesDB state
  const [deliveryFacilitiesDB, setDeliveryFacilitiesDB] = useState([]);
  const [newDeliveryFac, setNewDeliveryFac] = useState({ label: "", city: "" });

  // Combine the lists for the dropdown
  const ALL_DELIVERY_FACILITIES = [
    ...DELIVERY_FACILITIES_CSV_DATA,
    ...deliveryFacilitiesDB
  ];


  // Auth inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regFacility, setRegFacility] = useState("");
  const [regDistrict, setRegDistrict] = useState(""); // for filtering in registration

  const [form, setForm] = useState(buildInitialForm());
  const isRegistering = React.useRef(false);

  const sf = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const toggleMulti = (field, value) => {
    setForm(prev => {
      const cur = prev[field] || [];
      const exclusive = value === "no_pncu" || value === "not_PPCU";
      if (cur.includes(value)) return { ...prev, [field]: cur.filter(v => v !== value) };
      if (exclusive) return { ...prev, [field]: [value] };
      return { ...prev, [field]: [...cur.filter(v => v !== "no_pncu" && v !== "not_PPCU"), value] };
    });
  };

  // All facilities merged (hardcoded + DB)
  const allHealthFacilities = [
    ...HEALTH_CENTERS,
    ...healthFacilitiesDB.filter(f => !HEALTH_CENTERS.find(h => h.value === f.value)),
  ];

  // ── Auth Listener ──
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (isRegistering.current) return;
      setLoading(true);
      if (u) {
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists() && snap.data().status === "approved") {
          const data = snap.data();
          setUser(u); setUserData(data);
          const hc = HEALTH_CENTERS.find(h =>
            h.label === data.facility || h.acronym === data.facility || h.value === data.facility
          );
          const autoFills = {
            // Auto-fill reporter name from registration fullName
            name_of_reporting_individual: data.fullName || "",
          };
          if (data.role === "encoder") {
            autoFills.get_hc_site = hc ? hc.acronym : data.facility;
            autoFills.facility_name = hc ? hc.value : "";
            autoFills.district_no_reporting_facility = hc ? hc.district : "";
          }
          setForm(prev => ({ ...prev, ...autoFills }));
          loadCases();
          loadHealthFacilities();
          loadDeliveryFacilities();
        } else {
          if (snap.exists() && snap.data().status === "pending")
            alert("Access Denied: Account is pending Admin approval.");
          await signOut(auth);
        }
      } else { setUser(null); setUserData(null); }
      setLoading(false);
    });
    return () => unsub();
  }, []);


const loadDeliveryFacilities = async () => {
  const snap = await getDocs(collection(db, "delivery_facilities_extra"));
  setDeliveryFacilitiesDB(snap.docs.map(d => ({ id: d.id, ...d.data() })));
};

const addDeliveryFacility = async () => {
  if (!newDeliveryFac.label.trim()) return alert("Please enter facility name");
  const value = newDeliveryFac.label.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  try {
    await addDoc(collection(db, "delivery_facilities_extra"), {
      label: newDeliveryFac.label,
      value: value,
      city: newDeliveryFac.city,
      addedAt: new Date().toISOString(),
    });
    setNewDeliveryFac({ label: "", city: "" });
    await loadDeliveryFacilities();
    alert("Added successfully!");
  } catch (err) {
    alert("Failed to add facility: " + err.message);
  }
};












  // ── Data Fetching ──
  const loadCases = async () => {
    setTableLoading(true);
    const snap = await getDocs(collection(db, "cases"));
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    setCases(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    setTableLoading(false);
  };

  const loadUsers = async () => {
    setTableLoading(true);
    const snap = await getDocs(collection(db, "users"));
    setAllUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setTableLoading(false);
  };

  const loadHealthFacilities = async () => {
    const snap = await getDocs(collection(db, "health_facilities"));
    setHealthFacilitiesDB(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => { if (page === "admin") { loadUsers(); loadHealthFacilities(); loadDeliveryFacilities();} }, [page]);

  // ── Case ID ──
  useEffect(() => {
    const age = calcAge(form.mothers_birth_date);
    const formattedDate = form.mothers_birth_date ? form.mothers_birth_date.replace(/-/g, '') : "00000000";
    const generatedId = `${form.family_serial || "0000"}-${form.get_hc_site || "SITE"}-${(form.mothers_last_name || "LNAME").toUpperCase()}-${formattedDate}`;
    setForm(prev => ({ ...prev, mothers_age: age, case_id: generatedId }));
  }, [form.family_serial, form.get_hc_site, form.mothers_last_name, form.mothers_birth_date]);

  // ── Facility → Site Acronym ──
  useEffect(() => {
    if (form.facility_name && userData?.role !== "encoder") {
      const hc = allHealthFacilities.find(h => h.value === form.facility_name);
      if (hc) sf("get_hc_site", hc.acronym || hc.value.toUpperCase());
    }
  }, [form.facility_name]);

  // ── Actions ──
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regFacility) { alert("Please select a Health Facility."); return; }
    try {
      isRegistering.current = true;
      const res = await createUserWithEmailAndPassword(auth, email, password);
      // Find facility to get district
      const hc = allHealthFacilities.find(h => h.value === regFacility);
      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid, email,
        fullName: regFullName,
        facility: hc ? hc.label : regFacility,
        facilityValue: regFacility,
        facilityDistrict: hc ? hc.district : "",
        role: "encoder",
        status: "pending",
        createdAt: new Date().toISOString()
      });
      await signOut(auth);
      isRegistering.current = false;
      alert("Registration sent! Wait for Admin approval.");
      setMode("login");
    } catch (err) {
      isRegistering.current = false;
      alert(err.message);
    }
  };

  const saveRecord = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "cases"), {
        ...form,
        encodedBy: user?.uid || "",
        encodedByName: userData?.fullName || "",
        createdAt: new Date().toISOString()
      });
      alert("Record Saved Successfully!");
      const initialF = buildInitialForm();
      if (userData?.role === "encoder") {
        const hc = HEALTH_CENTERS.find(h => h.label === userData.facility || h.acronym === userData.facility || h.value === userData.facilityValue);
        setForm({
          ...initialF,
          name_of_reporting_individual: userData.fullName || "",
          get_hc_site: hc ? hc.acronym : userData.facility,
          facility_name: hc ? hc.value : initialF.facility_name,
          district_no_reporting_facility: hc ? hc.district : initialF.district_no_reporting_facility,
        });
      } else {
        setForm({ ...initialF, name_of_reporting_individual: userData?.fullName || "" });
      }
      loadCases();
    } catch (err) { alert("Error: " + err.message); }
  };

  const approveUser = async (id) => {
    await updateDoc(doc(db, "users", id), { status: "approved" });
    loadUsers();
  };

  const deleteUserRecord = async (id) => {
    if (!confirm("Delete this user?")) return;
    await deleteDoc(doc(db, "users", id));
    loadUsers();
  };

  const saveRoleEdit = async (id) => {
    const edit = roleEdits[id];
    if (!edit) return;
    const update = { role: edit.role };
    if (edit.role === "district_supervisor") {
      update.supervisorDistrict = edit.district || "";
    } else {
      update.supervisorDistrict = "";
    }
    await updateDoc(doc(db, "users", id), update);
    setRoleEdits(prev => { const n = { ...prev }; delete n[id]; return n; });
    loadUsers();
  };

  const addHealthFacility = async () => {
    if (!newFacility.label.trim() || !newFacility.district) {
      alert("Please enter facility name and select district.");
      return;
    }
    const value = newFacility.label.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    await addDoc(collection(db, "health_facilities"), {
      ...newFacility,
      value,
      acronym: newFacility.acronym || value.toUpperCase().slice(0, 6),
      addedAt: new Date().toISOString(),
    });
    setNewFacility({ label: "", district: "", acronym: "" });
    loadHealthFacilities();
    alert("Health facility added successfully!");
  };

  const deleteHealthFacility = async (id) => {
    if (!confirm("Remove this custom facility?")) return;
    await deleteDoc(doc(db, "health_facilities", id));
    loadHealthFacilities();
  };

  // ── Role-scoped cases ──
  const roleCases = cases.filter(c => {
    if (userData?.role === "admin") return true;
    if (userData?.role === "district_supervisor")
      return c.district_no_reporting_facility === userData.supervisorDistrict;
    // Encoder: own cases (by UID) OR backward-compat (by HC site for old records)
    return c.encodedBy === user?.uid || (!c.encodedBy && c.get_hc_site === form.get_hc_site);
  });

  // ── Search-filtered cases (for archive view) ──
  const filteredCases = roleCases.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return [c.case_id, c.mothers_last_name, c.mothers_first_name, c.get_hc_site]
      .join(" ").toLowerCase().includes(q);
  });

  // ── Dashboard cases (with extra filters) ──
  const dashCases = roleCases.filter(c => {
    if (dashAgeGroup && ageGroup(c.mothers_age) !== dashAgeGroup) return false;
    if (dashBarangay && c.mothers_barangay_address !== dashBarangay) return false;
    if (dashHC && (userData?.role === "admin" || userData?.role === "district_supervisor")) {
      if (c.get_hc_site !== dashHC) return false;
    }
    return true;
  });

  // Dashboard stats
  const ageGroupCounts = AGE_GROUPS.map(ag => ({
    label: ag,
    count: dashCases.filter(c => ageGroup(c.mothers_age) === ag).length,
  }));
  const maxAGCount = Math.max(...ageGroupCounts.map(a => a.count), 1);

  const barangayCounts = Object.entries(
    dashCases.reduce((acc, c) => {
      if (c.mothers_barangay_address) {
        acc[c.mothers_barangay_address] = (acc[c.mothers_barangay_address] || 0) + 1;
      }
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 8);

  const hcCounts = Object.entries(
    dashCases.reduce((acc, c) => {
      if (c.get_hc_site) acc[c.get_hc_site] = (acc[c.get_hc_site] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  // ── Weight Classification ──
  const weightClass = (g) => {
    if (!g || g === "") return "";
    const n = parseFloat(g);
    if (n === 0) return "Unknown";
    return n < 2500 ? "⚠ Low Birth Weight" : "✓ Normal Birth Weight";
  };

  const filteredHCs = form.district_no_reporting_facility
    ? allHealthFacilities.filter(h => h.district === form.district_no_reporting_facility)
    : allHealthFacilities;

  // ════════════════════════════════════════════════
  //  LOADING
  // ════════════════════════════════════════════════
  if (loading) return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"/>
        <p className="text-slate-500 font-bold text-sm">Loading...</p>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════
  //  LOGIN / REGISTER
  // ════════════════════════════════════════════════
  if (!user) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="bg-blue-700 px-8 pt-8 pb-6 text-white">
          <h1 className="text-2xl font-black tracking-tighter">MHP System</h1>
          <p className="text-blue-200 text-xs font-bold uppercase tracking-widest mt-1">
            Maternal Health Program · QCESD
          </p>
        </div>
        <div className="p-8 space-y-4">
          <div className="flex bg-slate-100 rounded-2xl p-1 mb-2">
            {["login","register"].map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${mode === m ? "bg-white shadow text-blue-700" : "text-slate-400"}`}>
                {m}
              </button>
            ))}
          </div>

          {mode === "login" ? (
            <div className="space-y-3">
              <input className={inp} placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
              <input className={inp} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
              <button onClick={() => signInWithEmailAndPassword(auth, email, password)}
                className="w-full bg-blue-700 text-white py-3 rounded-2xl font-black shadow-lg hover:bg-blue-800 transition-all">
                Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <input required className={inp} placeholder="Full Name"
                onChange={e => setRegFullName(e.target.value)} />
              <input required className={inp} placeholder="Email"
                onChange={e => setEmail(e.target.value)} />
              <input required className={inp} type="password" placeholder="Password"
                onChange={e => setPassword(e.target.value)} />

              {/* Facility selection: district filter + searchable dropdown */}
              <div>
                <label className={lbl_cls}>Health Facility <span className="text-red-400">*</span></label>
                <select className={`${sel} mb-2`} value={regDistrict}
                  onChange={e => { setRegDistrict(e.target.value); setRegFacility(""); }}>
                  <option value="">— Filter by District (optional) —</option>
                  {DISTRICTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
                <SearchableSelect
                  options={allHealthFacilities}
                  value={regFacility}
                  onChange={setRegFacility}
                  placeholder="Type to search facility..."
                  filterDistrict={regDistrict}
                />
                {regFacility && (
                  <p className="text-[10px] text-emerald-600 font-bold mt-1">
                    ✓ Selected: {allHealthFacilities.find(h => h.value === regFacility)?.label}
                  </p>
                )}
              </div>

              <button type="submit"
                className="w-full bg-emerald-600 text-white py-3 rounded-2xl font-black shadow-lg uppercase tracking-wide">
                Submit for Approval
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════
  //  MAIN APP
  // ════════════════════════════════════════════════
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 font-sans">
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r flex-shrink-0 flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-blue-800 uppercase tracking-tight">MHP System</h2>
            <button onClick={() => signOut(auth)} title="Logout"
              className="text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl p-2 transition-all text-base leading-none">
              🚪
            </button>
          </div>
          <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-xl mt-2 text-[10px] font-black uppercase tracking-widest leading-tight">
            {userData?.fullName === "district_supervisor" ? "District Supervisor" : userData?.fullName}
            <br/>
            {userData?.role === "district_supervisor" ? "District Supervisor" : userData?.role}
            <br/>
            <span className="normal-case font-semibold text-blue-500">
              {userData?.role === "district_supervisor"
                ? (DISTRICTS.find(d => d.value === userData?.supervisorDistrict)?.label || "No District Assigned")
                : (userData?.facility || "Central Admin")}
            </span>
          </div>
        </div>
        <nav className="p-4 space-y-1 flex-1">
          {/* Dashboard for ALL roles */}
          <button onClick={() => setPage("dashboard")}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${page === "dashboard" ? "bg-blue-600 text-white shadow" : "text-slate-500 hover:bg-slate-100"}`}>
            📊  Dashboard
          </button>
          <button onClick={() => setPage("add")}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${page === "add" ? "bg-blue-600 text-white shadow" : "text-slate-500 hover:bg-slate-100"}`}>
            ➕  New Record
          </button>
          <button onClick={() => setPage("cases")}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${page === "cases" ? "bg-blue-600 text-white shadow" : "text-slate-500 hover:bg-slate-100"}`}>
            📁  View Cases
          </button>
          {(userData?.role === "admin") && (
            <button onClick={() => setPage("admin")}
              className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-all ${page === "admin" ? "bg-orange-500 text-white shadow" : "text-orange-600 hover:bg-orange-50"}`}>
              👤  Account Management
            </button>
          )}
        </nav>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">

        {/* ═══════ DASHBOARD ═══════ */}
        {page === "dashboard" && (
          <div className="space-y-6 max-w-5xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b">
              <div>
                <h1 className="text-3xl font-black text-slate-800 tracking-tighter">Dashboard</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">
                  {userData?.role === "encoder" && `Your Cases · ${userData?.facility}`}
                  {userData?.role === "district_supervisor" && `${DISTRICTS.find(d=>d.value===userData?.supervisorDistrict)?.label || "District"} Overview`}
                  {userData?.role === "admin" && "System-Wide Overview"}
                </p>
              </div>
              <button onClick={loadCases}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-xs uppercase hover:bg-blue-700 transition-all">
                Refresh Data
              </button>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className={lbl_cls + " mb-3"}>Filter Dashboard</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={lbl_cls}>Age Group</label>
                  <select className={sel} value={dashAgeGroup} onChange={e => setDashAgeGroup(e.target.value)}>
                    <option value="">All Age Groups</option>
                    {AGE_GROUPS.map(ag => <option key={ag} value={ag}>{ag}</option>)}
                  </select>
                </div>
                <div>
                  <label className={lbl_cls}>Barangay</label>
                  <select className={sel} value={dashBarangay} onChange={e => setDashBarangay(e.target.value)}>
                    <option value="">All Barangays</option>
                    {QC_BARANGAYS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                  </select>
                </div>
                {(userData?.role === "admin" || userData?.role === "district_supervisor") && (
                  <div>
                    <label className={lbl_cls}>Health Center</label>
                    <select className={sel} value={dashHC} onChange={e => setDashHC(e.target.value)}>
                      <option value="">All Health Centers</option>
                      {(userData?.role === "district_supervisor"
                        ? allHealthFacilities.filter(h => h.district === userData?.supervisorDistrict)
                        : allHealthFacilities
                      ).map(h => <option key={h.value} value={h.acronym || h.value}>{h.label}</option>)}
                    </select>
                  </div>
                )}
              </div>
              {(dashAgeGroup || dashBarangay || dashHC) && (
                <button onClick={() => { setDashAgeGroup(""); setDashBarangay(""); setDashHC(""); }}
                  className="mt-3 text-xs font-bold text-blue-600 hover:underline">
                  ✕ Clear Filters
                </button>
              )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Cases", value: dashCases.length, color: "blue", icon: "📋" },
                { label: "Adolescent (15–19)", value: dashCases.filter(c => ageGroup(c.mothers_age) === "Age 15–19 (Adolescent)").length, color: "amber", icon: "⚠" },
                { label: "Low Birth Weight", value: dashCases.filter(c => c.childs_weight_grams && parseFloat(c.childs_weight_grams) < 2500 && parseFloat(c.childs_weight_grams) > 0).length, color: "rose", icon: "👶" },
                { label: "With PhilHealth", value: dashCases.filter(c => c.mothers_philhealth === "yes").length, color: "emerald", icon: "🏥" },
              ].map(card => (
                <div key={card.label} className={`bg-white rounded-2xl border p-5 shadow-sm`}>
                  <div className="text-2xl mb-1">{card.icon}</div>
                  <p className="text-3xl font-black text-slate-800">{card.value}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">{card.label}</p>
                </div>
              ))}
            </div>

            {/* Age Group Distribution */}
            <div className="bg-white rounded-2xl border p-6 shadow-sm">
              <h3 className="font-black text-sm uppercase tracking-widest text-slate-500 mb-4">Cases by Age Group</h3>
              <div className="space-y-3">
                {ageGroupCounts.map(ag => (
                  <div key={ag.label} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 w-40 shrink-0">{ag.label}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                        style={{ width: `${Math.max((ag.count / maxAGCount) * 100, ag.count > 0 ? 5 : 0)}%` }}>
                        {ag.count > 0 && <span className="text-white text-[10px] font-black">{ag.count}</span>}
                      </div>
                    </div>
                    <span className="text-xs font-black text-slate-700 w-8 text-right">{ag.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Top Barangays */}
              <div className="bg-white rounded-2xl border p-6 shadow-sm">
                <h3 className="font-black text-sm uppercase tracking-widest text-slate-500 mb-4">Top Barangays</h3>
                {barangayCounts.length > 0 ? (
                  <div className="space-y-2">
                    {barangayCounts.map(([brgy, count], i) => (
                      <div key={brgy} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-slate-300 w-5">{i + 1}</span>
                          <span className="text-sm font-semibold text-slate-700 capitalize">{brgy.replace(/_/g, " ")}</span>
                        </div>
                        <span className="bg-blue-50 text-blue-700 text-xs font-black px-2 py-0.5 rounded-full">{count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-300 text-sm italic text-center py-6">No data available</p>
                )}
              </div>

              {/* Health Center Breakdown — admin/supervisor only */}
              {(userData?.role === "admin" || userData?.role === "district_supervisor") && (
                <div className="bg-white rounded-2xl border p-6 shadow-sm">
                  <h3 className="font-black text-sm uppercase tracking-widest text-slate-500 mb-4">
                    Cases by Health Center
                  </h3>
                  {hcCounts.length > 0 ? (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {hcCounts.map(([hc, count], i) => (
                        <div key={hc} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-300 w-5">{i + 1}</span>
                            <span className="text-xs font-black text-slate-700 uppercase">{hc}</span>
                          </div>
                          <span className="bg-emerald-50 text-emerald-700 text-xs font-black px-2 py-0.5 rounded-full">{count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-300 text-sm italic text-center py-6">No data available</p>
                  )}
                </div>
              )}

              {/* Delivery Type breakdown — encoder sees this instead of HC breakdown */}
              {userData?.role === "encoder" && (
                <div className="bg-white rounded-2xl border p-6 shadow-sm">
                  <h3 className="font-black text-sm uppercase tracking-widest text-slate-500 mb-4">Delivery Types</h3>
                  {TYPE_OF_DELIVERY.map(td => {
                    const count = dashCases.filter(c => c.type_of_delivery === td.value).length;
                    return count > 0 ? (
                      <div key={td.value} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                        <span className="text-sm font-semibold text-slate-700">{td.label}</span>
                        <span className="bg-violet-50 text-violet-700 text-xs font-black px-2 py-0.5 rounded-full">{count}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══════ ADMIN ═══════ */}
        {page === "admin" && (
          <div className="space-y-4 max-w-5xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Account Management</h1>
            </div>

            {/* Sub-tabs */}
            <div className="flex gap-2">
              {[
                { key: "users", label: "👤  Users" },
                { key: "facilities", label: "🏥  Health Facilities" },
              ].map(t => (
                <button key={t.key} onClick={() => setAdminSubTab(t.key)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${adminSubTab === t.key
                    ? "bg-blue-600 text-white shadow"
                    : "bg-white border text-slate-500 hover:border-blue-300"}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── Users Sub-tab ── */}
            {adminSubTab === "users" && (
              <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center bg-orange-50">
                  <p className="font-black text-orange-900 text-sm uppercase tracking-widest">User Approval & Role Management</p>
                  <button onClick={loadUsers} className="text-xs font-bold bg-orange-200 text-orange-800 px-3 py-1 rounded-full uppercase">Refresh</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
                      <tr>
                        <th className="p-4">User</th>
                        <th className="p-4">Facility</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 min-w-[220px]">Role</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm">
                      {allUsers.filter(u => u.role !== "admin").map(u => {
                        const edit = roleEdits[u.id];
                        const currentRole = edit?.role ?? u.role;
                        const currentDistrict = edit?.district ?? u.supervisorDistrict ?? "";
                        return (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="p-4">
                              <p className="font-bold">{u.fullName}</p>
                              <p className="text-[10px] text-slate-400">{u.email}</p>
                            </td>
                            <td className="p-4 text-xs font-semibold text-slate-600">{u.facility}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${u.status === "approved" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="space-y-2">
                                <select
                                  className="w-full border border-slate-200 p-2 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-400"
                                  value={currentRole}
                                  onChange={e => setRoleEdits(prev => ({ ...prev, [u.id]: { ...prev[u.id], role: e.target.value, district: currentDistrict } }))}>
                                  <option value="encoder">Encoder</option>
                                  <option value="district_supervisor">District Supervisor</option>
                                </select>
                                {currentRole === "district_supervisor" && (
                                  <select
                                    className="w-full border border-blue-200 p-2 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-400 bg-blue-50"
                                    value={currentDistrict}
                                    onChange={e => setRoleEdits(prev => ({ ...prev, [u.id]: { ...prev[u.id], district: e.target.value, role: currentRole } }))}>
                                    <option value="">— Assign District —</option>
                                    {DISTRICTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                                  </select>
                                )}
                                {roleEdits[u.id] && (
                                  <button onClick={() => saveRoleEdit(u.id)}
                                    className="w-full bg-blue-600 text-white py-1.5 rounded-lg text-xs font-black hover:bg-blue-700 transition-all">
                                    Save Role
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col gap-2 items-center">
                                {u.status === "pending" && (
                                  <button onClick={() => approveUser(u.id)}
                                    className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg font-bold text-xs w-full">
                                    Approve
                                  </button>
                                )}
                                <button onClick={() => deleteUserRecord(u.id)}
                                  className="text-red-500 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg font-bold text-xs w-full">
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── Health Facilities Sub-tab ── */}
            {adminSubTab === "facilities" && (
              <div className="space-y-4">
                {/* Add New */}
                <div className="bg-white rounded-2xl border p-6 shadow-sm">
                  <h3 className="font-black text-sm text-slate-700 uppercase tracking-widest mb-4">Add New Health Facility</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2">
                      <label className={lbl_cls}>Facility Name *</label>
                      <input className={inp} placeholder="e.g. Bagong Nayon Health Center"
                        value={newFacility.label}
                        onChange={e => setNewFacility(prev => ({ ...prev, label: e.target.value }))} />
                    </div>
                    <div>
                      <label className={lbl_cls}>District *</label>
                      <select className={sel} value={newFacility.district}
                        onChange={e => setNewFacility(prev => ({ ...prev, district: e.target.value }))}>
                        <option value="">— Select —</option>
                        {DISTRICTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={lbl_cls}>Acronym</label>
                      <input className={inp} placeholder="e.g. BNHC"
                        value={newFacility.acronym}
                        onChange={e => setNewFacility(prev => ({ ...prev, acronym: e.target.value.toUpperCase() }))} />
                    </div>
                  </div>
                  <button onClick={addHealthFacility}
                    className="mt-4 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-emerald-700 transition-all">
                    ➕ Add Facility
                  </button>
                </div>

                {adminSubTab === "facilities" && (
  <div className="space-y-6">
    {/* NEW SECTION: Manage Delivery List */}
    <div className="bg-white rounded-2xl border p-6 shadow-sm border-blue-100">
      <h3 className="font-black text-sm text-blue-700 uppercase tracking-widest mb-4">
        Add to Delivery Facilities List
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input className={inp} placeholder="Facility Name (e.g. St. Lukes)"
          value={newDeliveryFac.label}
          onChange={e => setNewDeliveryFac(prev => ({ ...prev, label: e.target.value }))} />
        <input className={inp} placeholder="City (Optional)"
          value={newDeliveryFac.city}
          onChange={e => setNewDeliveryFac(prev => ({ ...prev, city: e.target.value }))} />
      </div>
      <button onClick={addDeliveryFacility}
        className="mt-4 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black text-sm hover:bg-blue-700">
        ➕ Add to Searchable Choices
      </button>
    </div>
    
    {/* ... your existing Health Centers code continues here ... */}
  </div>
)}

                {/* Delivery Facilities Added List */}
    {deliveryFacilitiesDB.length > 0 && (
      <div className="bg-white rounded-2xl border overflow-hidden shadow-sm border-blue-100">
        <div className="p-4 border-b bg-blue-50 flex justify-between items-center">
          <p className="font-black text-blue-800 text-sm uppercase tracking-widest">
            Custom Delivery Facilities ({deliveryFacilitiesDB.length})
          </p>
          <button onClick={loadDeliveryFacilities}
            className="text-xs font-bold bg-blue-200 text-blue-800 px-3 py-1 rounded-full">Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
              <tr>
                <th className="p-3">Facility Name</th>
                <th className="p-3">City</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {deliveryFacilitiesDB.map(fac => (
                <tr key={fac.id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold text-slate-700">{fac.label}</td>
                  <td className="p-3 text-xs text-slate-500">{fac.city || "—"}</td>
                  <td className="p-3 text-center">
                    <button onClick={async () => {
                      if (!confirm("Remove this delivery facility?")) return;
                      try {
                        await deleteDoc(doc(db, "delivery_facilities_extra", fac.id));
                        await loadDeliveryFacilities();
                      } catch (err) {
                        alert("Failed to remove: " + err.message);
                      }
                    }} className="text-red-500 hover:bg-red-50 border border-red-200 px-3 py-1 rounded-lg text-xs font-bold">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}

                {/* Built-in Facilities List */}
                <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
                  <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
                    <p className="font-black text-slate-700 text-sm uppercase tracking-widest">
                      All Facilities ({allHealthFacilities.length})
                    </p>
                    <button onClick={loadHealthFacilities}
                      className="text-xs font-bold bg-slate-200 text-slate-700 px-3 py-1 rounded-full">Refresh</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
                        <tr>
                          <th className="p-3">Facility Name</th>
                          <th className="p-3">District</th>
                          <th className="p-3">Acronym</th>
                          <th className="p-3 text-center">Source</th>
                          <th className="p-3 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y text-sm">
                        {allHealthFacilities.map(hc => (
                          <tr key={hc.value} className="hover:bg-slate-50">
                            <td className="p-3 font-semibold text-slate-700">{hc.label}</td>
                            <td className="p-3 text-xs text-slate-500">{DISTRICTS.find(d => d.value === hc.district)?.label || "—"}</td>
                            <td className="p-3 font-black text-xs text-blue-700">{hc.acronym || "—"}</td>
                            <td className="p-3 text-center">
                              {hc.id ? (
                                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">Custom</span>
                              ) : (
                                <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">Built-in</span>
                              )}
                            </td>
                            <td className="p-3 text-center">
                              {hc.id ? (
                                <button onClick={() => deleteHealthFacility(hc.id)}
                                  className="text-red-500 hover:bg-red-50 border border-red-200 px-3 py-1 rounded-lg text-xs font-bold">
                                  Remove
                                </button>
                              ) : (
                                <span className="text-slate-300 text-xs">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════ NEW RECORD ═══════ */}
        {page === "add" && (
          <form onSubmit={saveRecord} className="max-w-4xl space-y-6">
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 pb-6 border-b">
              <div>
                <h1 className="text-3xl font-black text-slate-800 tracking-tighter">New Case Registration</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">
                  Maternal Health Program · QCESD
                </p>
              </div>
              <div className="bg-slate-900 text-white px-5 py-3 rounded-2xl font-mono text-xs font-bold shadow-xl border-t border-slate-700 shrink-0">
                <p className="text-slate-400 text-[9px] uppercase tracking-widest mb-0.5">MHP Case ID</p>
                {form.case_id}
              </div>
            </div>

            {/* ── SECTION 1: Reporting Facility ── */}
            <SectionCard title="1. Reporting Facility Information" color="blue">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="District No. of Reporting Facility" required>
                  {userData?.role === "encoder" ? (
                    <div className={`${inp} bg-slate-50 font-bold text-slate-700`}>
                      {DISTRICTS.find(d => d.value === form.district_no_reporting_facility)?.label || form.district_no_reporting_facility || "—"}
                      <span className="ml-2 text-[10px] text-slate-400 font-normal">(auto-filled)</span>
                    </div>
                  ) : (
                    <select className={sel} value={form.district_no_reporting_facility}
                      onChange={e => { sf("district_no_reporting_facility", e.target.value); sf("facility_name",""); }}>
                      <option value="">— Select District —</option>
                      {DISTRICTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                    </select>
                  )}
                </Field>
                <Field label="Facility Name" required>
                  {userData?.role === "encoder" ? (
                    <div className={`${inp} bg-slate-50 font-bold text-slate-700`}>
                      {allHealthFacilities.find(h => h.value === form.facility_name)?.label || userData?.facility || "—"}
                      <span className="ml-2 text-[10px] text-slate-400 font-normal">(auto-filled)</span>
                    </div>
                  ) : (
                    <SearchableSelect
                      options={filteredHCs}
                      value={form.facility_name}
                      onChange={v => sf("facility_name", v)}
                      placeholder="Type to search facility..."
                    />
                  )}
                </Field>
                <Field label="Position" required>
                  <select className={sel} value={form.Position} onChange={e => sf("Position", e.target.value)}>
                    <option value="">— Select Position —</option>
                    {POSITIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </Field>
                <Field label="Name of Reporting Individual" required>
                  {userData?.role === "encoder" ? (
                    <div className={`${inp} bg-slate-50 font-bold text-slate-700`}>
                      {form.name_of_reporting_individual || "—"}
                      <span className="ml-2 text-[10px] text-slate-400 font-normal">(auto-filled)</span>
                    </div>
                  ) : (
                    <input className={inp} placeholder="Full name of reporter"
                      value={form.name_of_reporting_individual}
                      onChange={e => sf("name_of_reporting_individual", e.target.value)} />
                  )}
                </Field>
              </div>
              {form.get_hc_site && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2 text-xs font-black text-blue-700 uppercase tracking-widest">
                  HC Site Code: {form.get_hc_site}
                </div>
              )}
            </SectionCard>

            {/* ── SECTION 2: Patient Intercept Classification ── */}
            <SectionCard title="2. Patient Intercept Classification" color="indigo">
              <Field label="Patient Intercept Classification" required>
                <div className="grid grid-cols-2 gap-2">
                  {REPORT_CLASSIFICATIONS.map(rc => (
                    <button key={rc.value} type="button"
                      onClick={() => sf("reporting_classification", rc.value)}
                      className={`px-4 py-3 rounded-xl border text-sm font-bold text-left transition-all ${form.reporting_classification === rc.value
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "border-slate-200 text-slate-600 hover:border-indigo-300"}`}>
                      {rc.label}
                    </button>
                  ))}
                </div>
              </Field>
              {form.reporting_classification === "transferred_in" && (
                <Field label="Name of Previous Facility" required>
                  <input className={inp} placeholder="Name of the facility transferred from"
                    value={form.previous_facility} onChange={e => sf("previous_facility", e.target.value)} />
                </Field>
              )}
            </SectionCard>

            {/* ── SECTION 3: Mother's Information ── */}
            <SectionCard title="3. Mother's Information" color="emerald">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Family Serial Number" required>
                  <input className={inp} type="number" placeholder="e.g. 2024001"
                    value={form.family_serial} onChange={e => sf("family_serial", e.target.value)} />
                </Field>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <YesNo label="Mother's QCID" value={form.mothers_qcid} onChange={v => sf("mothers_qcid", v)} required />
                {form.mothers_qcid === "yes" && (
                  <Field label="Mother's QCID No." required>
                    <input className={inp} type="number" placeholder="QCID Number"
                      value={form.mothers_qcid_no} onChange={e => sf("mothers_qcid_no", e.target.value)} />
                  </Field>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <YesNo label="Mother's With PhilHealth" value={form.mothers_philhealth} onChange={v => sf("mothers_philhealth", v)} required />
                {form.mothers_philhealth === "yes" && (
                  <Field label="Mother's PhilHealth No." required>
                    <input className={inp} type="number" placeholder="PhilHealth Number"
                      value={form.mothers_philhealth_no} onChange={e => sf("mothers_philhealth_no", e.target.value)} />
                  </Field>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Mother's Last Name" required>
                  <input className={`${inp} uppercase`} placeholder="Last Name"
                    value={form.mothers_last_name} onChange={e => sf("mothers_last_name", e.target.value.toUpperCase())} />
                </Field>
                <Field label="Mother's First Name" required>
                  <input className={`${inp} uppercase`} placeholder="First Name"
                    value={form.mothers_first_name} onChange={e => sf("mothers_first_name", e.target.value.toUpperCase())} />
                </Field>
                <Field label="Mother's Middle Name" required hint='Input "NA" if none'>
                  <input className={`${inp} uppercase`} placeholder="Middle Name or NA"
                    value={form.mothers_middle_name} onChange={e => sf("mothers_middle_name", e.target.value.toUpperCase())} />
                </Field>
              </div>
              <Field label="Mother's Contact No." required>
                <input className={inp} placeholder="e.g. 09XX-XXX-XXXX"
                  value={form.mothers_contact_no} onChange={e => sf("mothers_contact_no", e.target.value)} />
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Mother's Citizenship" required>
                  <select className={sel} value={form.mothers_citizenship} onChange={e => sf("mothers_citizenship", e.target.value)}>
                    <option value="">— Select —</option>
                    <option value="filipino">Filipino</option>
                    <option value="others">Others</option>
                  </select>
                </Field>
                {form.mothers_citizenship === "others" && (
                  <Field label="Specify Citizenship" required>
                    <input className={inp} placeholder="Specify citizenship"
                      value={form.mothers_citizenship_others} onChange={e => sf("mothers_citizenship_others", e.target.value)} />
                  </Field>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Mother's Religion" required>
                  <select className={sel} value={form.mothers_religion} onChange={e => sf("mothers_religion", e.target.value)}>
                    <option value="">— Select Religion —</option>
                    {RELIGIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </Field>
                {form.mothers_religion === "others" && (
                  <Field label="Specify Religion" required>
                    <input className={inp} placeholder="Specify religion"
                      value={form.mothers_religion_others} onChange={e => sf("mothers_religion_others", e.target.value)} />
                  </Field>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Mother's City Address" required>
                  <select className={sel} value={form.mothers_city_address} onChange={e => sf("mothers_city_address", e.target.value)}>
                    <option value="">— Select City —</option>
                    <option value="quezon_city">Quezon City</option>
                    <option value="others">Others (Outside QC)</option>
                  </select>
                </Field>
                {form.mothers_city_address === "others" && (
                  <Field label="Specify City Address" required>
                    <input className={inp} placeholder="City / Municipality"
                      value={form.mothers_city_address_others} onChange={e => sf("mothers_city_address_others", e.target.value)} />
                  </Field>
                )}
              </div>
              {form.mothers_city_address === "quezon_city" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Mother's District Address" required>
                    <select className={sel} value={form.mothers_district_address}
                      onChange={e => { sf("mothers_district_address", e.target.value); sf("mothers_barangay_address", ""); }}>
                      <option value="">— Select District —</option>
                      {DISTRICTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Mother's Barangay Address" required>
                    <select className={sel} value={form.mothers_barangay_address}
                      onChange={e => sf("mothers_barangay_address", e.target.value)}>
                      <option value="">— Select Barangay —</option>
                      {(form.mothers_district_address
                        ? QC_BARANGAYS.filter(b => b.district === form.mothers_district_address)
                        : QC_BARANGAYS
                      ).map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Mother's Street Name" required>
                    <input className={inp} placeholder="Street name"
                      value={form.mothers_streetname_address} onChange={e => sf("mothers_streetname_address", e.target.value)} />
                  </Field>
                  <Field label="Mother's House No." required>
                    <input className={inp} placeholder="House / Unit number"
                      value={form.mothers_house_no} onChange={e => sf("mothers_house_no", e.target.value)} />
                  </Field>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Mother's Birth Date" required>
                  <input type="date" className={inp}
                    value={form.mothers_birth_date} onChange={e => sf("mothers_birth_date", e.target.value)} />
                </Field>
                <Field label="Mother's Age (Auto-calculated)">
                  <div className={`${inp} bg-slate-50 font-black text-blue-700`}>
                    {form.mothers_age !== "" ? `${form.mothers_age} years old` : "—"}
                  </div>
                </Field>
                <Field label="Age Group">
                  <div className={`${inp} bg-slate-50 font-bold text-slate-600 text-xs`}>
                    {form.mothers_age !== "" ? ageGroup(form.mothers_age) : "—"}
                  </div>
                </Field>
              </div>
              {form.mothers_age !== "" && form.mothers_age >= 11 && form.mothers_age <= 19 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm font-bold text-amber-700">
                  ⚠ Adolescent pregnancy case detected. Please verify data.
                </div>
              )}
              {form.mothers_age !== "" && form.mothers_age >= 40 && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-sm font-bold text-orange-700">
                  ⚠ Maternal age is 40 years and above. Are you sure this is correct?
                </div>
              )}
              {form.mothers_age !== "" && form.mothers_age < 10 && form.mothers_birth_date && (
                <div className="bg-red-50 border border-red-300 rounded-xl p-3 text-sm font-bold text-red-700">
                  ❌ Maternal Alert: Age is under 10 years. This record cannot be saved. Please contact your supervisor.
                </div>
              )}
              <Field label="Mother's Socio-Economic Classification" required>
                <div className="flex gap-3">
                  {SOCIO_ECONOMICS.map(s => (
                    <button key={s.value} type="button"
                      onClick={() => sf("mothers_socio_economics", form.mothers_socio_economics === s.value ? "" : s.value)}
                      className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${form.mothers_socio_economics === s.value
                        ? "bg-emerald-500 text-white border-emerald-500"
                        : "border-slate-200 text-slate-500 hover:border-emerald-300"}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </Field>
              <YesNo label="Mother is Currently Working?" value={form.mother_is_currently_work}
                onChange={v => sf("mother_is_currently_work", v)} required />
              {form.mother_is_currently_work === "yes" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-4 border-l-4 border-emerald-200">
                  <Field label="Mother's Occupation" required>
                    <input className={inp} placeholder="Occupation / Job title"
                      value={form.mothers_occupation} onChange={e => sf("mothers_occupation", e.target.value)} />
                  </Field>
                  <Field label="Company Name">
                    <input className={inp} placeholder="Employer / Company name"
                      value={form.mothers_company_name} onChange={e => sf("mothers_company_name", e.target.value)} />
                  </Field>
                  <Field label="Company Address">
                    <input className={inp} placeholder="Company address"
                      value={form.mothers_company_address} onChange={e => sf("mothers_company_address", e.target.value)} />
                  </Field>
                </div>
              )}
              <Field label="Mother's Educational Attainment" required>
                <select className={sel} value={form.mothers_educational_attainment}
                  onChange={e => sf("mothers_educational_attainment", e.target.value)}>
                  <option value="">— Select —</option>
                  {EDUCATIONAL_ATTAINMENT.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                </select>
              </Field>
              <YesNo label="Mother is Currently Studying?" value={form.mother_is_currently_studying}
                onChange={v => sf("mother_is_currently_studying", v)} required />
              {form.mother_is_currently_studying === "yes" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-emerald-200">
                  <Field label="Educational Level" required>
                    <select className={sel} value={form.mothers_educational_level}
                      onChange={e => sf("mothers_educational_level", e.target.value)}>
                      <option value="">— Select Level —</option>
                      {EDUCATIONAL_LEVELS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                    </select>
                  </Field>
                  <Field label="School Type" required>
                    <select className={sel} value={form.mothers_school_type}
                      onChange={e => sf("mothers_school_type", e.target.value)}>
                      <option value="">— Select —</option>
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                  </Field>
                  <Field label="School Name">
                    <input className={inp} placeholder="Name of school"
                      value={form.mothers_school_name} onChange={e => sf("mothers_school_name", e.target.value)} />
                  </Field>
                  <Field label="School Address" hint="City, Barangay, Street">
                    <input className={inp} placeholder="City, Barangay, Street"
                      value={form.mothers_school_address} onChange={e => sf("mothers_school_address", e.target.value)} />
                  </Field>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Mother's Gravida" required>
                  <input type="number" min="0" className={inp} placeholder="No. of pregnancies"
                    value={form.mothers_gravida} onChange={e => sf("mothers_gravida", e.target.value)} />
                </Field>
                <Field label="Mother's Parity" required>
                  <input type="number" min="0" className={inp} placeholder="No. of deliveries"
                    value={form.mothers_parity} onChange={e => sf("mothers_parity", e.target.value)} />
                </Field>
              </div>
              <YesNo label="Is there an Identified Father of the Child?" value={form.is_there_an_identified_father}
                onChange={v => sf("is_there_an_identified_father", v)} required />
            </SectionCard>

            {/* ── SECTION 4: Father's Information ── */}
            {form.is_there_an_identified_father === "yes" && (
              <SectionCard title="4. Father's Information" color="violet">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <YesNo label="Father's QCID" value={form.fathers_qcid} onChange={v => sf("fathers_qcid", v)} required />
                  {form.fathers_qcid === "yes" && (
                    <Field label="Father's QCID No." required>
                      <input className={inp} type="number" placeholder="QCID Number"
                        value={form.fathers_qcid_no} onChange={e => sf("fathers_qcid_no", e.target.value)} />
                    </Field>
                  )}
                  <YesNo label="Father's With PhilHealth" value={form.fathers_philhealth} onChange={v => sf("fathers_philhealth", v)} required />
                  {form.fathers_philhealth === "yes" && (
                    <Field label="Father's PhilHealth No." required>
                      <input className={inp} type="number" placeholder="PhilHealth Number"
                        value={form.fathers_philhealth_no} onChange={e => sf("fathers_philhealth_no", e.target.value)} />
                    </Field>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Field label="Father's Last Name" required>
                    <input className={`${inp} uppercase`} placeholder="Last Name"
                      value={form.fathers_last_name} onChange={e => sf("fathers_last_name", e.target.value.toUpperCase())} />
                  </Field>
                  <Field label="Father's First Name" required>
                    <input className={`${inp} uppercase`} placeholder="First Name"
                      value={form.fathers_first_name} onChange={e => sf("fathers_first_name", e.target.value.toUpperCase())} />
                  </Field>
                  <Field label="Father's Middle Name" required>
                    <input className={`${inp} uppercase`} placeholder="Middle Name"
                      value={form.fathers_middle_name} onChange={e => sf("fathers_middle_name", e.target.value.toUpperCase())} />
                  </Field>
                  <Field label="Father's Suffix">
                    <input className={`${inp} uppercase`} placeholder="Jr., Sr., III"
                      value={form.fathers_suffix} onChange={e => sf("fathers_suffix", e.target.value.toUpperCase())} />
                  </Field>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Father's Religion" required>
                    <select className={sel} value={form.fathers_religion} onChange={e => sf("fathers_religion", e.target.value)}>
                      <option value="">— Select Religion —</option>
                      {RELIGIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  </Field>
                  {form.fathers_religion === "others" && (
                    <Field label="Specify Religion" required>
                      <input className={inp} placeholder="Specify religion"
                        value={form.if_fathers_religion_is_others} onChange={e => sf("if_fathers_religion_is_others", e.target.value)} />
                    </Field>
                  )}
                </div>
                <YesNo label="Father's Address Same as Mother's?" value={form.fathers_address_same_as_mothers}
                  onChange={v => sf("fathers_address_same_as_mothers", v)} required />
                {form.fathers_address_same_as_mothers === "no" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-violet-200">
                    <Field label="Father's City Address" required>
                      <select className={sel} value={form.fathers_city_address} onChange={e => sf("fathers_city_address", e.target.value)}>
                        <option value="">— Select —</option>
                        <option value="quezon_city">Quezon City</option>
                        <option value="others">Others</option>
                      </select>
                    </Field>
                    {form.fathers_city_address === "others" && (
                      <Field label="Specify City" required>
                        <input className={inp} placeholder="City / Municipality"
                          value={form.fathers_city_address_others} onChange={e => sf("fathers_city_address_others", e.target.value)} />
                      </Field>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Father's Birth Date" required>
                    <input type="date" className={inp} value={form.fathers_birth_date}
                      onChange={e => sf("fathers_birth_date", e.target.value)} />
                  </Field>
                  <Field label="Father's Age (Auto)">
                    <div className={`${inp} bg-slate-50 font-black text-violet-700`}>
                      {form.fathers_birth_date ? `${calcAge(form.fathers_birth_date)} years old` : "—"}
                    </div>
                  </Field>
                  <Field label="Father's Socio-Economic" required>
                    <select className={sel} value={form.fathers_socio_economic} onChange={e => sf("fathers_socio_economic", e.target.value)}>
                      <option value="">— Select —</option>
                      {SOCIO_ECONOMICS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </Field>
                </div>
                <YesNo label="Father is Currently Working?" value={form.fathers_is_currently_work}
                  onChange={v => sf("fathers_is_currently_work", v)} required />
                {form.fathers_is_currently_work === "yes" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-4 border-l-4 border-violet-200">
                    <Field label="Father's Occupation" required>
                      <input className={inp} placeholder="Occupation"
                        value={form.fathers_occupation} onChange={e => sf("fathers_occupation", e.target.value)} />
                    </Field>
                    <Field label="Company Name">
                      <input className={inp} placeholder="Company name"
                        value={form.fathers_company_name} onChange={e => sf("fathers_company_name", e.target.value)} />
                    </Field>
                    <Field label="Company Address">
                      <input className={inp} placeholder="Company address"
                        value={form.fathers_company_address} onChange={e => sf("fathers_company_address", e.target.value)} />
                    </Field>
                  </div>
                )}
                <Field label="Father's Educational Attainment" required>
                  <select className={sel} value={form.fathers_educational_attainment}
                    onChange={e => sf("fathers_educational_attainment", e.target.value)}>
                    <option value="">— Select —</option>
                    {EDUCATIONAL_ATTAINMENT.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                  </select>
                </Field>
                <YesNo label="Father is Currently Studying?" value={form.father_is_currently_studying}
                  onChange={v => sf("father_is_currently_studying", v)} required />
                {form.father_is_currently_studying === "yes" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-violet-200">
                    <Field label="Educational Level" required>
                      <select className={sel} value={form.fathers_educational_level}
                        onChange={e => sf("fathers_educational_level", e.target.value)}>
                        <option value="">— Select —</option>
                        {EDUCATIONAL_LEVELS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
                      </select>
                    </Field>
                  </div>
                )}
              </SectionCard>
            )}

            {/* ── SECTION 5: Pre-Natal Check-Up ── */}
            <SectionCard title="5. Pre-Natal Check-Up Information" color="teal">
              <MultiCheck label="Pre-Natal Check-Up Services" options={PRENATAL_OPTIONS}
                values={form.prenatal_checkup_count} onChange={v => toggleMulti("prenatal_checkup_count", v)} />
              {["1st","2nd","3rd","4th","5th","6th","7th","8th"].map((n) => {
                const key = `${n.toLowerCase()}_pncu`;
                if (!form.prenatal_checkup_count.includes(key)) return null;
                const fld = `date_of_${n.toLowerCase()}_pncu`;
                return (
                  <Field key={key} label={`Date of ${n} Pre-Natal Check-Up`} required>
                    <input type="date" className={inp} value={form[fld] || ""}
                      onChange={e => sf(fld, e.target.value)} />
                  </Field>
                );
              })}
              {form.prenatal_checkup_count.includes("no_pncu") && (
                <Field label="Reason/s for No Pre-Natal Check-Up" required>
                  <input className={inp} placeholder="State reason/s"
                    value={form.if_no_prenatal_checkup_reasons}
                    onChange={e => sf("if_no_prenatal_checkup_reasons", e.target.value)} />
                </Field>
              )}
            </SectionCard>

            {/* ── SECTION 6: Delivery Information ── */}
            <SectionCard title="6. Delivery Information" color="rose">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Pregnancy Term" required>
                  <div className="flex gap-3">
                    {FULL_PRE_TERM.map(ft => (
                      <button key={ft.value} type="button"
                        onClick={() => sf("full_pre_term", form.full_pre_term === ft.value ? "" : ft.value)}
                        className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${form.full_pre_term === ft.value
                          ? "bg-rose-500 text-white border-rose-500"
                          : "border-slate-200 text-slate-500 hover:border-rose-300"}`}>
                        {ft.label}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Type of Delivery" required>
                  <select className={sel} value={form.type_of_delivery} onChange={e => sf("type_of_delivery", e.target.value)}>
                    <option value="">— Select —</option>
                    {TYPE_OF_DELIVERY.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </Field>
                <Field label="Date of Delivery" required>
                  <input type="date" className={inp} value={form.date_of_delivery}
                    onChange={e => sf("date_of_delivery", e.target.value)} />
                </Field>
                <Field label="Time of Delivery">
                  <input type="time" className={inp} value={form.time_of_delivery}
                    onChange={e => sf("time_of_delivery", e.target.value)} />
                </Field>
              </div>
            </SectionCard>

            {/* ── SECTION 7: Child's Information ── */}
            <SectionCard title="7. Child's Information" color="amber">
              <Field label="How Many Children Born?" required>
                <div className="flex gap-3">
                  {CHILD_BORN_OPTIONS.map(c => (
                    <button key={c.value} type="button"
                      onClick={() => sf("how_many_child_born", form.how_many_child_born === c.value ? "" : c.value)}
                      className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${form.how_many_child_born === c.value
                        ? "bg-amber-500 text-white border-amber-500"
                        : "border-slate-200 text-slate-500 hover:border-amber-300"}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </Field>
              {["single_child","twins","triplets"].includes(form.how_many_child_born) && (
                <ChildForm num={1} form={form} sf={sf}
                  lastKey="childs_last_name" firstKey="childs_first_name"
                  midKey="childs_middle_name" sufKey="childs_suffix"
                  sexKey="childs_sex" wtKey="childs_weight_grams"
                  weightClass={weightClass} />
              )}
              {["twins","triplets"].includes(form.how_many_child_born) && (
                <ChildForm num={2} form={form} sf={sf}
                  lastKey="childs_last_name2" firstKey="childs_first_name2"
                  midKey="childs_middle_name2" sufKey="childs_suffix2"
                  sexKey="childs_sex2" wtKey="childs_weight_grams2"
                  weightClass={weightClass} />
              )}
              {form.how_many_child_born === "triplets" && (
                <ChildForm num={3} form={form} sf={sf}
                  lastKey="childs_last_name3" firstKey="childs_first_name3"
                  midKey="childs_middle_name3" sufKey="childs_suffix3"
                  sexKey="childs_sex3" wtKey="childs_weight_grams3"
                  weightClass={weightClass} />
              )}
            </SectionCard>

            {/* ── SECTION 8: Facility & Attendant ── */}
            <SectionCard title="8. Facility and Attendant Information" color="cyan">
              <Field label="Delivery: Type of Facility" required>
                <div className="flex gap-3">
                  {FACILITY_TYPES.map(ft => (
                    <button key={ft.value} type="button"
                      onClick={() => sf("facility_information", form.facility_information === ft.value ? "" : ft.value)}
                      className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${form.facility_information === ft.value
                        ? "bg-cyan-600 text-white border-cyan-600"
                        : "border-slate-200 text-slate-500 hover:border-cyan-300"}`}>
                      {ft.label}
                    </button>
                  ))}
                </div>
              </Field>
              {form.facility_information === "health_facility" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-cyan-200">
                  <Field label="Health Facility Type" required>
                    <select className={sel} value={form.health_facility_type} onChange={e => sf("health_facility_type", e.target.value)}>
                      <option value="">— Select —</option>
                      {HEALTH_FACILITY_TYPES.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Health Facility Ownership" required>
                    <select className={sel} value={form.health_facility_ownership} onChange={e => sf("health_facility_ownership", e.target.value)}>
                      <option value="">— Select —</option>
                      {OWNERSHIP_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Health Facility City Address" required>
                    <select className={sel} value={form.health_facility_city_address} onChange={e => sf("health_facility_city_address", e.target.value)}>
                      <option value="">— Select —</option>
                      <option value="quezon_city">Quezon City</option>
                      <option value="others">Others</option>
                    </select>
                  </Field>
                  <Field label="Health Facility Name" required>
  <SearchableSelect 
    options={ALL_DELIVERY_FACILITIES} 
    value={form.name_of_health_facility} 
    onChange={(val) => sf("name_of_health_facility", val)} 
    placeholder="Search hospital or lying-in..." 
  />
</Field>
                </div>
              )}
              {form.facility_information === "non_health_facility" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-cyan-200">
                  <Field label="Non-Health Facility Type" required>
                    <div className="flex gap-3">
                      {NON_HF_TYPES.map(n => (
                        <button key={n.value} type="button"
                          onClick={() => sf("non_health_facility_nhf_type", n.value)}
                          className={`flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${form.non_health_facility_nhf_type === n.value
                            ? "bg-cyan-600 text-white border-cyan-600"
                            : "border-slate-200 text-slate-500"}`}>
                          {n.label}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
              )}
              {(form.facility_information === "health_facility" || form.facility_information === "non_health_facility") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {form.facility_information === "non_health_facility" && form.non_health_facility_nhf_type === "home" && (
                    <Field label="Birthing Attendant Name" required>
                      <input className={inp} placeholder="Name of birth attendant"
                        value={form.birthing_attendant_name} onChange={e => sf("birthing_attendant_name", e.target.value)} />
                    </Field>
                  )}
                  {form.facility_information === "health_facility" && (
                    <Field label="Birthing Attendant Position (Health Facility)" required>
                      <select className={sel} value={form.birth_attendant_position_health_facility}
                        onChange={e => sf("birth_attendant_position_health_facility", e.target.value)}>
                        <option value="">— Select Position —</option>
                        {ATTENDANT_HEALTH_POSITIONS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                      </select>
                    </Field>
                  )}
                  {form.facility_information === "non_health_facility" && (
                    <Field label="Birthing Attendant Position (Non-Health Facility)" required>
                      <select className={sel} value={form.birth_attendant_non_position_health_facility}
                        onChange={e => sf("birth_attendant_non_position_health_facility", e.target.value)}>
                        <option value="">— Select Position —</option>
                        {ATTENDANT_NON_HEALTH_POSITIONS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                      </select>
                    </Field>
                  )}
                  {(form.birth_attendant_position_health_facility === "other_health_facility" ||
                    form.birth_attendant_non_position_health_facility === "other_non_health_facility") && (
                    <Field label="Specify Birth Attendant Position" required>
                      <input className={inp} placeholder="Specify position"
                        value={form.if_birth_attendant_position_others_specify}
                        onChange={e => sf("if_birth_attendant_position_others_specify", e.target.value)} />
                    </Field>
                  )}
                </div>
              )}
            </SectionCard>

            {/* ── SECTION 9: Post-Partum ── */}
            <SectionCard title="9. Post-Partum Information" color="orange">
              <MultiCheck label="Post-Partum Check-Up" options={POSTPARTUM_OPTIONS}
                values={form.postpartum_checkup} onChange={v => toggleMulti("postpartum_checkup", v)} />
              {form.postpartum_checkup.includes("w_24hrs") && (
                <Field label="Date: Within 24 Hours Post-Partum">
                  <input type="date" className={inp} value={form.date_of_post_partum_within_24_hrs}
                    onChange={e => sf("date_of_post_partum_within_24_hrs", e.target.value)} />
                </Field>
              )}
              {form.postpartum_checkup.includes("3rd_day") && (
                <Field label="Date: 3rd Day After Delivery">
                  <input type="date" className={inp} value={form.date_of_post_partum_3rd_after_delivery}
                    onChange={e => sf("date_of_post_partum_3rd_after_delivery", e.target.value)} />
                </Field>
              )}
              {form.postpartum_checkup.includes("7th_14th_day") && (
                <Field label="Date: 7th–14th Day After Delivery">
                  <input type="date" className={inp} value={form.date_of_post_partum_7_14_after_delivery}
                    onChange={e => sf("date_of_post_partum_7_14_after_delivery", e.target.value)} />
                </Field>
              )}
              {form.postpartum_checkup.includes("6th_weeks") && (
                <Field label="Date: 6th Week After Delivery">
                  <input type="date" className={inp} value={form.date_of_post_partum_6thweeks_after_delivery}
                    onChange={e => sf("date_of_post_partum_6thweeks_after_delivery", e.target.value)} />
                </Field>
              )}
            </SectionCard>

            <div className="bg-slate-900 text-white rounded-2xl p-6 text-center">
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Generated MHP Case ID</p>
              <p className="font-mono text-lg font-black text-emerald-400">{form.case_id}</p>
              <p className="text-slate-500 text-xs mt-2 font-semibold">
                📌 Please note this ID on the ITR for future reference
              </p>
            </div>

            <button type="submit"
              className="w-full bg-blue-700 text-white py-5 rounded-3xl font-black text-xl shadow-2xl hover:bg-blue-800 transform hover:scale-[1.01] transition-all uppercase tracking-wide">
              Submit Record
            </button>
          </form>
        )}

        {/* ═══════ VIEW ARCHIVES ═══════ */}
        {page === "cases" && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-800 tracking-tight">Case Table</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                  {userData?.role === "admin" && "All Facilities (Admin View)"}
                  {userData?.role === "district_supervisor" && `${DISTRICTS.find(d=>d.value===userData?.supervisorDistrict)?.label || "District"} — Supervisor View`}
                  {userData?.role === "encoder" && `Your Cases · ${userData?.facility}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input className={`${inp} w-72`} placeholder="🔍 Search by ID or name..."
                  onChange={e => setSearch(e.target.value)} />
                <button onClick={loadCases}
                  className="bg-blue-600 text-white px-4 py-3 rounded-xl font-bold text-xs uppercase hover:bg-blue-700 transition-all whitespace-nowrap">
                  Refresh
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      {["MHP Case ID","Patient Name","HC Site","Classification","Date of Delivery","Type of Delivery","Born","Encoded"].map(h => (
                        <th key={h} className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">{h}</th>
                      ))}
                      <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {tableLoading ? (
                      <tr><td colSpan="9" className="p-10 text-center animate-pulse text-slate-400 font-bold">Loading records...</td></tr>
                    ) : filteredCases.length > 0 ? filteredCases.map(c => (
                      <tr key={c.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3 font-mono text-[11px] font-black text-blue-600 whitespace-nowrap">{fmt(c.case_id)}</td>
                        <td className="px-4 py-3">
                          <p className="font-black uppercase text-xs">{c.mothers_last_name}, {c.mothers_first_name}</p>
                          <p className="text-[10px] text-slate-400">{c.mothers_middle_name}</p>
                        </td>
                        <td className="px-4 py-3 text-[11px] font-black text-slate-500 uppercase">{fmt(c.get_hc_site)}</td>
                        <td className="px-4 py-3">
                          <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase px-2 py-1 rounded-full">
                            {lbl(REPORT_CLASSIFICATIONS, c.reporting_classification)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                          {c.date_of_delivery ? new Date(c.date_of_delivery).toLocaleDateString("en-PH") : "—"}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-500 whitespace-nowrap">
                          {lbl(TYPE_OF_DELIVERY, c.type_of_delivery)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${
                            c.how_many_child_born === "twins" ? "bg-amber-50 text-amber-700" :
                            c.how_many_child_born === "triplets" ? "bg-rose-50 text-rose-700" :
                            "bg-slate-50 text-slate-600"}`}>
                            {lbl(CHILD_BORN_OPTIONS, c.how_many_child_born)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[10px] text-slate-400 whitespace-nowrap">
                          {c.createdAt ? new Date(c.createdAt).toLocaleDateString("en-PH") : "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => setViewingCase(c)}
                            className="bg-blue-600 text-white px-4 py-1.5 rounded-xl text-xs font-black hover:bg-blue-700 transition-all shadow-sm">
                            View
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan="9" className="p-10 text-center text-slate-300 font-black italic">No records found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-3 border-t bg-slate-50 text-[11px] font-bold text-slate-400">
                Showing {filteredCases.length} record{filteredCases.length !== 1 ? "s" : ""}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ═══════ VIEW MODAL ═══════ */}
      {viewingCase && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl my-6 overflow-hidden">
            <div className="bg-slate-900 text-white p-6 flex justify-between items-start">
              <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Case Record Details</p>
                <h2 className="font-mono text-lg font-black text-emerald-400">{viewingCase.case_id}</h2>
                <p className="text-slate-300 text-sm font-bold mt-1 uppercase">
                  {viewingCase.mothers_last_name}, {viewingCase.mothers_first_name} {viewingCase.mothers_middle_name}
                </p>
              </div>
              <button onClick={() => setViewingCase(null)}
                className="text-slate-400 hover:text-white text-2xl leading-none transition-colors">×</button>
            </div>
            <div className="overflow-y-auto max-h-[75vh]">
              <div className="p-6 space-y-6">
                <ModalSection title="Reporting Facility" color="blue">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="District" value={lbl(DISTRICTS, viewingCase.district_no_reporting_facility)} />
                    <DR label="Facility Name" value={lbl(allHealthFacilities, viewingCase.facility_name)} />
                    <DR label="HC Site Code" value={viewingCase.get_hc_site} />
                    <DR label="Reporter's Position" value={lbl(POSITIONS, viewingCase.Position)} />
                    <DR label="Reporter's Name" value={viewingCase.name_of_reporting_individual} />
                    <DR label="Date Encoded" value={viewingCase.createdAt ? new Date(viewingCase.createdAt).toLocaleString("en-PH") : "—"} />
                  </div>
                </ModalSection>
                <ModalSection title="Patient Intercept Classification" color="indigo">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="Classification" value={lbl(REPORT_CLASSIFICATIONS, viewingCase.reporting_classification)} />
                    {viewingCase.reporting_classification === "transferred_in" &&
                      <DR label="Previous Facility" value={viewingCase.previous_facility} />}
                  </div>
                </ModalSection>
                <ModalSection title="Mother's Information" color="emerald">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="Family Serial No." value={viewingCase.family_serial} />
                    <DR label="Full Name" value={`${viewingCase.mothers_last_name}, ${viewingCase.mothers_first_name} ${viewingCase.mothers_middle_name || ""}`} />
                    <DR label="Birth Date" value={viewingCase.mothers_birth_date} />
                    <DR label="Age" value={viewingCase.mothers_age ? `${viewingCase.mothers_age} years old` : "—"} />
                    <DR label="Contact No." value={viewingCase.mothers_contact_no} />
                    <DR label="Citizenship" value={lbl([{value:"filipino",label:"Filipino"},{value:"others",label:"Others"}], viewingCase.mothers_citizenship)} />
                    <DR label="Religion" value={lbl(RELIGIONS, viewingCase.mothers_religion)} />
                    <DR label="City Address" value={viewingCase.mothers_city_address === "quezon_city" ? "Quezon City" : viewingCase.mothers_city_address_others || viewingCase.mothers_city_address} />
                    {viewingCase.mothers_city_address === "quezon_city" && <>
                      <DR label="District" value={lbl(DISTRICTS, viewingCase.mothers_district_address)} />
                      <DR label="Barangay" value={viewingCase.mothers_barangay_address} />
                      <DR label="Street" value={viewingCase.mothers_streetname_address} />
                      <DR label="House No." value={viewingCase.mothers_house_no} />
                    </>}
                    <DR label="QCID" value={viewingCase.mothers_qcid === "yes" ? `Yes — ${viewingCase.mothers_qcid_no}` : lbl([{value:"yes",label:"Yes"},{value:"no",label:"No"}], viewingCase.mothers_qcid)} />
                    <DR label="PhilHealth" value={viewingCase.mothers_philhealth === "yes" ? `Yes — ${viewingCase.mothers_philhealth_no}` : lbl([{value:"yes",label:"Yes"},{value:"no",label:"No"}], viewingCase.mothers_philhealth)} />
                    <DR label="Socio-Economic" value={lbl(SOCIO_ECONOMICS, viewingCase.mothers_socio_economics)} />
                    <DR label="Educational Attainment" value={lbl(EDUCATIONAL_ATTAINMENT, viewingCase.mothers_educational_attainment)} />
                    <DR label="Currently Working?" value={viewingCase.mother_is_currently_work === "yes" ? `Yes — ${viewingCase.mothers_occupation}` : lbl([{value:"yes",label:"Yes"},{value:"no",label:"No"}], viewingCase.mother_is_currently_work)} />
                    <DR label="Gravida" value={viewingCase.mothers_gravida} />
                    <DR label="Parity" value={viewingCase.mothers_parity} />
                  </div>
                </ModalSection>
                {viewingCase.is_there_an_identified_father === "yes" && (
                  <ModalSection title="Father's Information" color="violet">
                    <div className="grid grid-cols-2 gap-x-6">
                      <DR label="Full Name" value={`${viewingCase.fathers_last_name}, ${viewingCase.fathers_first_name} ${viewingCase.fathers_middle_name || ""} ${viewingCase.fathers_suffix || ""}`} />
                      <DR label="Birth Date" value={viewingCase.fathers_birth_date} />
                      <DR label="Age" value={viewingCase.fathers_birth_date ? `${calcAge(viewingCase.fathers_birth_date)} years old` : "—"} />
                      <DR label="Religion" value={lbl(RELIGIONS, viewingCase.fathers_religion)} />
                      <DR label="Socio-Economic" value={lbl(SOCIO_ECONOMICS, viewingCase.fathers_socio_economic)} />
                      <DR label="Educational Attainment" value={lbl(EDUCATIONAL_ATTAINMENT, viewingCase.fathers_educational_attainment)} />
                      <DR label="Currently Working?" value={viewingCase.fathers_is_currently_work === "yes" ? `Yes — ${viewingCase.fathers_occupation}` : lbl([{value:"yes",label:"Yes"},{value:"no",label:"No"}], viewingCase.fathers_is_currently_work)} />
                      <DR label="Address Same as Mother?" value={lbl([{value:"yes",label:"Yes"},{value:"no",label:"No"}], viewingCase.fathers_address_same_as_mothers)} />
                    </div>
                  </ModalSection>
                )}
                <ModalSection title="Pre-Natal Check-Up" color="teal">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="Check-Ups Attended" value={lbl(PRENATAL_OPTIONS, viewingCase.prenatal_checkup_count)} />
                    {viewingCase.prenatal_checkup_count?.includes("no_pncu") &&
                      <DR label="Reason for No Check-Up" value={viewingCase.if_no_prenatal_checkup_reasons} />}
                    {["1st","2nd","3rd","4th","5th","6th","7th","8th"].map(n => {
                      const key = `date_of_${n.toLowerCase()}_pncu`;
                      if (!viewingCase[key]) return null;
                      return <DR key={key} label={`${n} Check-Up Date`} value={viewingCase[key]} />;
                    })}
                  </div>
                </ModalSection>
                <ModalSection title="Delivery Information" color="rose">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="Pregnancy Term" value={lbl(FULL_PRE_TERM, viewingCase.full_pre_term)} />
                    <DR label="Date of Delivery" value={viewingCase.date_of_delivery} />
                    <DR label="Time of Delivery" value={viewingCase.time_of_delivery} />
                    <DR label="Type of Delivery" value={lbl(TYPE_OF_DELIVERY, viewingCase.type_of_delivery)} />
                  </div>
                </ModalSection>
                <ModalSection title="Child's Information" color="amber">
                  <DR label="Children Born" value={lbl(CHILD_BORN_OPTIONS, viewingCase.how_many_child_born)} />
                  {["","2","3"].map((n, i) => {
                    const ln = viewingCase[`childs_last_name${n}`];
                    if (!ln) return null;
                    const wt = viewingCase[`childs_weight_grams${n}`];
                    const wtCls = wt && parseFloat(wt) < 2500 && parseFloat(wt) > 0 ? " ⚠ Low Birth Weight" : wt && parseFloat(wt) >= 2500 ? " ✓ Normal" : "";
                    return (
                      <div key={i} className="border rounded-xl p-3 grid grid-cols-2 gap-x-6">
                        <DR label={`${i+1}${["st","nd","rd"][i]} Child — Full Name`} value={`${ln}, ${viewingCase[`childs_first_name${n}`]} ${viewingCase[`childs_middle_name${n}`] || ""} ${viewingCase[`childs_suffix${n}`] || ""}`} />
                        <DR label="Sex" value={lbl(SEX_OPTIONS, viewingCase[`childs_sex${n}`])} />
                        <DR label="Birth Weight (grams)" value={wt ? `${wt}g${wtCls}` : "—"} />
                      </div>
                    );
                  })}
                </ModalSection>
                <ModalSection title="Facility & Attendant Information" color="cyan">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="Facility Type" value={lbl(FACILITY_TYPES, viewingCase.facility_information)} />
                    {viewingCase.facility_information === "health_facility" && <>
                      <DR label="Health Facility Type" value={lbl(HEALTH_FACILITY_TYPES, viewingCase.health_facility_type)} />
                      <DR label="Ownership" value={lbl(OWNERSHIP_TYPES, viewingCase.health_facility_ownership)} />
                      <DR label="Health Facility Name" value={viewingCase.name_of_health_facility} />
                      <DR label="Birth Attendant Position" value={lbl(ATTENDANT_HEALTH_POSITIONS, viewingCase.birth_attendant_position_health_facility)} />
                    </>}
                    {viewingCase.facility_information === "non_health_facility" && <>
                      <DR label="Non-HF Type" value={lbl(NON_HF_TYPES, viewingCase.non_health_facility_nhf_type)} />
                      <DR label="Birth Attendant Name" value={viewingCase.birthing_attendant_name} />
                      <DR label="Birth Attendant Position" value={lbl(ATTENDANT_NON_HEALTH_POSITIONS, viewingCase.birth_attendant_non_position_health_facility)} />
                    </>}
                    {viewingCase.if_birth_attendant_position_others_specify &&
                      <DR label="Attendant Position (Specified)" value={viewingCase.if_birth_attendant_position_others_specify} />}
                  </div>
                </ModalSection>
                <ModalSection title="Post-Partum Information" color="orange">
                  <div className="grid grid-cols-2 gap-x-6">
                    <DR label="Post-Partum Check-Ups" value={lbl(POSTPARTUM_OPTIONS, viewingCase.postpartum_checkup)} />
                    {viewingCase.postpartum_checkup?.includes("w_24hrs") && <DR label="Date: Within 24hrs" value={viewingCase.date_of_post_partum_within_24_hrs} />}
                    {viewingCase.postpartum_checkup?.includes("3rd_day") && <DR label="Date: 3rd Day" value={viewingCase.date_of_post_partum_3rd_after_delivery} />}
                    {viewingCase.postpartum_checkup?.includes("7th_14th_day") && <DR label="Date: 7th–14th Day" value={viewingCase.date_of_post_partum_7_14_after_delivery} />}
                    {viewingCase.postpartum_checkup?.includes("6th_weeks") && <DR label="Date: 6th Week" value={viewingCase.date_of_post_partum_6thweeks_after_delivery} />}
                  </div>
                </ModalSection>
              </div>
            </div>
            <div className="border-t p-4 bg-slate-50 flex justify-end">
              <button onClick={() => setViewingCase(null)}
                className="bg-slate-800 text-white px-8 py-3 rounded-2xl font-black text-sm hover:bg-slate-900 transition-all">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════
//  SUB-COMPONENTS
// ═══════════════════════════════════════════════════
const inp2 = "w-full border border-slate-200 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white";

function ChildForm({ num, form, sf, lastKey, firstKey, midKey, sufKey, sexKey, wtKey, weightClass }) {
  const ordinal = ["1st", "2nd", "3rd"][num - 1];
  const wt = form[wtKey];
  const wc = weightClass(wt);
  return (
    <div className="border border-amber-100 rounded-2xl p-4 space-y-3 bg-amber-50/40">
      <h4 className="font-black text-amber-700 text-xs uppercase tracking-widest">{ordinal} Born Child</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Last Name *</label>
          <input className={`${inp2} uppercase`} placeholder="Last Name"
            value={form[lastKey]} onChange={e => sf(lastKey, e.target.value.toUpperCase())} />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">First Name *</label>
          <input className={`${inp2} uppercase`} placeholder="First Name"
            value={form[firstKey]} onChange={e => sf(firstKey, e.target.value.toUpperCase())} />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Middle Name</label>
          <input className={`${inp2} uppercase`} placeholder="Middle Name"
            value={form[midKey]} onChange={e => sf(midKey, e.target.value.toUpperCase())} />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Suffix</label>
          <input className={`${inp2} uppercase`} placeholder="Jr. / Sr. / III"
            value={form[sufKey]} onChange={e => sf(sufKey, e.target.value.toUpperCase())} />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Sex *</label>
          <div className="flex gap-2">
            {[{v:"male",l:"Male"},{v:"female",l:"Female"}].map(s => (
              <button key={s.v} type="button"
                onClick={() => sf(sexKey, form[sexKey] === s.v ? "" : s.v)}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-all ${form[sexKey] === s.v
                  ? (s.v === "male" ? "bg-blue-500 text-white border-blue-500" : "bg-pink-400 text-white border-pink-400")
                  : "border-slate-200 text-slate-500"}`}>
                {s.l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Weight (grams) *</label>
          <input type="number" className={inp2} placeholder="e.g. 3000"
            value={form[wtKey]} onChange={e => sf(wtKey, e.target.value)} />
        </div>
        {wt && (
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Weight Class</label>
            <div className={`${inp2} font-bold text-xs ${wc.includes("Low") ? "text-red-600 bg-red-50" : "text-green-700 bg-green-50"}`}>
              {wc}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ModalSection({ title, color, children }) {
  const colors = {
    blue:"bg-blue-700", emerald:"bg-emerald-700", violet:"bg-violet-700",
    indigo:"bg-indigo-700", teal:"bg-teal-700", rose:"bg-rose-700",
    amber:"bg-amber-600", cyan:"bg-cyan-700", orange:"bg-orange-600",
  };
  return (
    <div className="rounded-2xl border overflow-hidden">
      <div className={`${colors[color] || "bg-slate-700"} px-4 py-2`}>
        <h4 className="text-white font-black text-[10px] uppercase tracking-widest">{title}</h4>
      </div>
      <div className="px-4 py-2">{children}</div>
    </div>
  );
}