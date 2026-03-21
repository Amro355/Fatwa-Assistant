import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { Mail, Phone, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "تواصل معنا",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const email = settings["contact_email"] ?? "";
  const phone = settings["contact_phone"] ?? "";
  const website = settings["contact_website"] ?? "";

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-foreground mb-4">تواصل معنا</h1>
      <p className="text-muted-foreground mb-8 leading-relaxed">
        لأي استفسار أو اقتراح، يسعدنا التواصل معكم.
      </p>

      <div className="space-y-4 mb-10">
        {email && (
          <a href={`mailto:${email}`} className="flex items-center gap-4 p-4 border border-border rounded-xl bg-card hover:bg-muted transition-colors">
            <Mail className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">البريد الإلكتروني</p>
              <p className="font-medium text-foreground">{email}</p>
            </div>
          </a>
        )}
        {phone && (
          <a href={`tel:${phone}`} className="flex items-center gap-4 p-4 border border-border rounded-xl bg-card hover:bg-muted transition-colors">
            <Phone className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">رقم الهاتف</p>
              <p className="font-medium text-foreground">{phone}</p>
            </div>
          </a>
        )}
        {website && (
          <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 border border-border rounded-xl bg-card hover:bg-muted transition-colors">
            <Globe className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">الموقع الإلكتروني</p>
              <p className="font-medium text-foreground">{website}</p>
            </div>
          </a>
        )}
        {!email && !phone && !website && (
          <div className="p-6 border border-border rounded-xl bg-card text-center text-muted-foreground text-sm">
            لم تُضف معلومات التواصل بعد. يمكن إضافتها من لوحة الإدارة.
          </div>
        )}
      </div>
    </div>
  );
}
