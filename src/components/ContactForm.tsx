import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Contact } from "@/types/customer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContactFormProps {
  contact?: Contact;
  customerId: string;
  onSubmit: (data: Partial<Contact>) => void;
  onCancel: () => void;
}

export const ContactForm = ({ contact, customerId, onSubmit, onCancel }: ContactFormProps) => {
  const { register, handleSubmit, setValue, watch } = useForm<Partial<Contact>>({
    defaultValues: contact || { customer_id: customerId },
  });

  const gender = watch("gender");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">姓名 *</Label>
          <Input id="name" {...register("name", { required: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">性別</Label>
          <Select value={gender} onValueChange={(value) => setValue("gender", value)}>
            <SelectTrigger>
              <SelectValue placeholder="選擇性別" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
              <SelectItem value="其他">其他</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">部門</Label>
          <Input id="department" {...register("department")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="position">職稱</Label>
          <Input id="position" {...register("position")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">電話</Label>
          <Input id="phone" {...register("phone")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="mobile">行動電話</Label>
          <Input id="mobile" {...register("mobile")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fax">傳真</Label>
          <Input id="fax" {...register("fax")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">郵箱</Label>
          <Input id="email" type="email" {...register("email")} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">備註</Label>
        <Textarea id="notes" {...register("notes")} rows={3} />
      </div>
      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">
          {contact ? "更新" : "新增"}
        </Button>
      </div>
    </form>
  );
};
