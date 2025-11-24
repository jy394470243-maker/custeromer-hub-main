import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Customer } from "@/types/customer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface CustomerFormProps {
  customer?: Customer;
  onSubmit: (data: Partial<Customer>) => void;
  onCancel: () => void;
}

export const CustomerForm = ({ customer, onSubmit, onCancel }: CustomerFormProps) => {
  const { register, handleSubmit, watch, setValue } = useForm<Partial<Customer>>({
    defaultValues: customer || {
      currency: "TWD",
      shipping_fee_included: false,
    },
  });

  const shippingFeeIncluded = watch("shipping_fee_included");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>基本資料</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="company_code">公司代號 *</Label>
            <Input id="company_code" {...register("company_code", { required: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_name">公司名稱 *</Label>
            <Input id="company_name" {...register("company_name", { required: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_short_name">公司簡稱</Label>
            <Input id="company_short_name" {...register("company_short_name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_english_name">公司英文名</Label>
            <Input id="company_english_name" {...register("company_english_name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_website">公司網站</Label>
            <Input id="company_website" type="url" {...register("company_website")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_email">公司信箱</Label>
            <Input id="company_email" type="email" {...register("company_email")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">行業別</Label>
            <Input id="industry" {...register("industry")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">常用幣別</Label>
            <Input id="currency" {...register("currency")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>聯絡資訊</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="company_phone_1">公司電話 1</Label>
            <Input id="company_phone_1" {...register("company_phone_1")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_phone_2">公司電話 2</Label>
            <Input id="company_phone_2" {...register("company_phone_2")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_phone_3">公司電話 3</Label>
            <Input id="company_phone_3" {...register("company_phone_3")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_fax">公司傳真</Label>
            <Input id="company_fax" {...register("company_fax")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>發票與地址</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tax_id">統一編號</Label>
              <Input id="tax_id" {...register("tax_id")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice_title">發票抬頭</Label>
              <Input id="invoice_title" {...register("invoice_title")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice_address">發票地址</Label>
            <Input id="invoice_address" {...register("invoice_address")} />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="mailing_address_1">通訊地址 1</Label>
            <Input id="mailing_address_1" {...register("mailing_address_1")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mailing_address_2">通訊地址 2</Label>
            <Input id="mailing_address_2" {...register("mailing_address_2")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mailing_address_3">通訊地址 3</Label>
            <Input id="mailing_address_3" {...register("mailing_address_3")} />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="shipping_fee_included"
              checked={shippingFeeIncluded}
              onCheckedChange={(checked) => setValue("shipping_fee_included", checked as boolean)}
            />
            <Label htmlFor="shipping_fee_included" className="cursor-pointer">
              郵寄費是否內扣
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>其他資訊</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="notes">備註</Label>
            <Textarea id="notes" {...register("notes")} rows={4} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">
          {customer ? "更新" : "新增"}
        </Button>
      </div>
    </form>
  );
};
