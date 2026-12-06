// src/components/EmployeeProfile/PersonalSection.jsx

import {
  User,
  Mail,
  Phone,
  CalendarDays,
  VenusAndMars,
  Heart,
  Globe,
  MapPin,
} from "lucide-react";
import SectionCard from "./SectionCard";
import InfoTile from "./InfoTile";



export default function PersonalSection({personalDetails,nationality}) {
  return (
    <SectionCard
      title="Personal Information"
      description="Employee identity and personal contact details."
      icon={<User size={22} />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <InfoTile
          icon={<User size={20} />}
          label="Full Name"
          value={personalDetails.f_name+" "+personalDetails.m_name+" "+personalDetails.l_name}
        />

        <InfoTile
          icon={<Mail size={20} />}
          label="Email Address"
          value={personalDetails.email}
        />

        <InfoTile
          icon={<Phone size={20} />}
          label="Phone Number"
          value={personalDetails.number}
        />

        <InfoTile
          icon={<CalendarDays size={20} />}
          label="Date of Birth"
          value={personalDetails.dob}
        />

        <InfoTile
          icon={<VenusAndMars size={20} />}
          label="Gender"
          value={personalDetails.gender}
        />

        <InfoTile
          icon={<Heart size={20} />}
          label="Marital Status"
          value={personalDetails.martial_status}
        />

       

        <InfoTile
          icon={<MapPin size={20} />}
          label="Address"
          // value="452 Tech Valley Drive, Bangalore, Karnataka 560001"
          value={personalDetails.address_line1+" "+personalDetails.city+" "+personalDetails.state+" "+personalDetails.pin}
          subtitle="Primary Residential Address"
          fullWidth
          clickable
        />

      </div>
    </SectionCard>
  );
}