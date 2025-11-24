import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "@/api/customers";
import { contactsApi } from "@/api/contacts";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ContactForm } from "@/components/ContactForm";
import { Customer, Contact } from "@/types/customer";
import { ArrowLeft, Plus, Pencil, Trash2, FileDown } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import jsPDF from "jspdf";

const CustomerDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | undefined>();
  const [deletingContactId, setDeletingContactId] = useState<string | null>(null);

  const { data: customer, isLoading: customerLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      if (!id) throw new Error("Customer ID is required");
      return await customersApi.getById(id);
    },
    enabled: !!id,
  });

  const { data: contacts, isLoading: contactsLoading } = useQuery({
    queryKey: ["contacts", id],
    queryFn: async () => {
      if (!id) throw new Error("Customer ID is required");
      return await contactsApi.listByCustomerId(id);
    },
    enabled: !!id,
  });

  const createContactMutation = useMutation({
    mutationFn: async (newContact: Omit<Contact, 'id' | 'created_at' | 'updated_at'>) => {
      if (!id) throw new Error("Customer ID is required");
      return await contactsApi.create(id, newContact);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts", id] });
      setIsContactFormOpen(false);
      toast({ title: "聯絡人新增成功" });
    },
    onError: (error: any) => {
      toast({ 
        title: "新增失敗", 
        description: error.message || "無法新增聯絡人", 
        variant: "destructive" 
      });
    },
  });

  const updateContactMutation = useMutation({
    mutationFn: async ({ id: contactId, ...updates }: Partial<Contact> & { id: string }) => {
      return await contactsApi.update(contactId, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts", id] });
      setIsContactFormOpen(false);
      setEditingContact(undefined);
      toast({ title: "聯絡人更新成功" });
    },
    onError: (error: any) => {
      toast({ 
        title: "更新失敗", 
        description: error.message || "無法更新聯絡人", 
        variant: "destructive" 
      });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (contactId: string) => {
      await contactsApi.delete(contactId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts", id] });
      setDeletingContactId(null);
      toast({ title: "聯絡人刪除成功" });
    },
    onError: (error: any) => {
      toast({ 
        title: "刪除失敗", 
        description: error.message || "無法刪除聯絡人", 
        variant: "destructive" 
      });
    },
  });

  const handleContactSubmit = (data: Partial<Contact>) => {
    if (editingContact) {
      updateContactMutation.mutate({ ...data, id: editingContact.id });
    } else {
      if (data.name && id) {
        createContactMutation.mutate({ ...data, customer_id: id, name: data.name } as Omit<Contact, 'id' | 'created_at' | 'updated_at'>);
      }
    }
  };

  const handleExportPDF = () => {
    if (!customer) return;

    const doc = new jsPDF();
    
    // 設置字體（使用支援中文的字體，這裡使用基本字體）
    doc.setFont("helvetica");
    
    // 標題
    doc.setFontSize(20);
    doc.text("Customer Information", 20, 20);
    
    // 客戶基本資料
    doc.setFontSize(12);
    let yPos = 40;
    const lineHeight = 10;
    
    doc.text(`Company Code: ${customer.company_code}`, 20, yPos);
    yPos += lineHeight;
    doc.text(`Company Name: ${customer.company_name}`, 20, yPos);
    yPos += lineHeight;
    
    if (customer.company_short_name) {
      doc.text(`Short Name: ${customer.company_short_name}`, 20, yPos);
      yPos += lineHeight;
    }
    
    if (customer.industry) {
      doc.text(`Industry: ${customer.industry}`, 20, yPos);
      yPos += lineHeight;
    }
    
    if (customer.company_phone_1) {
      doc.text(`Phone: ${customer.company_phone_1}`, 20, yPos);
      yPos += lineHeight;
    }
    
    if (customer.company_email) {
      doc.text(`Email: ${customer.company_email}`, 20, yPos);
      yPos += lineHeight;
    }
    
    if (customer.tax_id) {
      doc.text(`Tax ID: ${customer.tax_id}`, 20, yPos);
      yPos += lineHeight;
    }

    // 聯絡人資訊
    if (contacts && contacts.length > 0) {
      yPos += 10;
      doc.setFontSize(16);
      doc.text("Contacts", 20, yPos);
      yPos += lineHeight;
      
      doc.setFontSize(12);
      contacts.forEach((contact, index) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.text(`${index + 1}. ${contact.name}`, 20, yPos);
        yPos += lineHeight;
        
        if (contact.position) {
          doc.text(`   Position: ${contact.position}`, 20, yPos);
          yPos += lineHeight;
        }
        
        if (contact.mobile) {
          doc.text(`   Mobile: ${contact.mobile}`, 20, yPos);
          yPos += lineHeight;
        }
        
        if (contact.email) {
          doc.text(`   Email: ${contact.email}`, 20, yPos);
          yPos += lineHeight;
        }
        
        yPos += 5;
      });
    }
    
    doc.save(`${customer.company_name}_${new Date().toLocaleDateString()}.pdf`);
    toast({ title: "PDF 匯出成功" });
  };

  if (customerLoading || contactsLoading) {
    return (
      <Layout>
        <div className="text-center py-8">載入中...</div>
      </Layout>
    );
  }

  if (!customer) {
    return (
      <Layout>
        <div className="text-center py-8">找不到客戶資料</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回列表
            </Button>
            <div>
              <h2 className="text-3xl font-bold text-foreground">{customer.company_name}</h2>
              <p className="text-muted-foreground mt-1">{customer.company_code}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleExportPDF}>
            <FileDown className="h-4 w-4 mr-2" />
            匯出 PDF
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>基本資料</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">公司代號</p>
              <p className="font-medium">{customer.company_code}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">公司名稱</p>
              <p className="font-medium">{customer.company_name}</p>
            </div>
            {customer.company_short_name && (
              <div>
                <p className="text-sm text-muted-foreground">公司簡稱</p>
                <p className="font-medium">{customer.company_short_name}</p>
              </div>
            )}
            {customer.company_english_name && (
              <div>
                <p className="text-sm text-muted-foreground">公司英文名</p>
                <p className="font-medium">{customer.company_english_name}</p>
              </div>
            )}
            {customer.industry && (
              <div>
                <p className="text-sm text-muted-foreground">行業別</p>
                <p className="font-medium">{customer.industry}</p>
              </div>
            )}
            {customer.currency && (
              <div>
                <p className="text-sm text-muted-foreground">常用幣別</p>
                <p className="font-medium">{customer.currency}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>聯絡資訊</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customer.company_phone_1 && (
              <div>
                <p className="text-sm text-muted-foreground">公司電話 1</p>
                <p className="font-medium">{customer.company_phone_1}</p>
              </div>
            )}
            {customer.company_phone_2 && (
              <div>
                <p className="text-sm text-muted-foreground">公司電話 2</p>
                <p className="font-medium">{customer.company_phone_2}</p>
              </div>
            )}
            {customer.company_phone_3 && (
              <div>
                <p className="text-sm text-muted-foreground">公司電話 3</p>
                <p className="font-medium">{customer.company_phone_3}</p>
              </div>
            )}
            {customer.company_fax && (
              <div>
                <p className="text-sm text-muted-foreground">公司傳真</p>
                <p className="font-medium">{customer.company_fax}</p>
              </div>
            )}
            {customer.company_email && (
              <div>
                <p className="text-sm text-muted-foreground">公司信箱</p>
                <p className="font-medium">{customer.company_email}</p>
              </div>
            )}
            {customer.company_website && (
              <div>
                <p className="text-sm text-muted-foreground">公司網站</p>
                <p className="font-medium">
                  <a
                    href={customer.company_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {customer.company_website}
                  </a>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {(customer.tax_id || customer.invoice_title || customer.invoice_address || customer.mailing_address_1) && (
          <Card>
            <CardHeader>
              <CardTitle>發票與地址</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customer.tax_id && (
                  <div>
                    <p className="text-sm text-muted-foreground">統一編號</p>
                    <p className="font-medium">{customer.tax_id}</p>
                  </div>
                )}
                {customer.invoice_title && (
                  <div>
                    <p className="text-sm text-muted-foreground">發票抬頭</p>
                    <p className="font-medium">{customer.invoice_title}</p>
                  </div>
                )}
              </div>
              {customer.invoice_address && (
                <div>
                  <p className="text-sm text-muted-foreground">發票地址</p>
                  <p className="font-medium">{customer.invoice_address}</p>
                </div>
              )}
              {(customer.mailing_address_1 || customer.mailing_address_2 || customer.mailing_address_3) && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">通訊地址</p>
                    {customer.mailing_address_1 && <p className="font-medium">{customer.mailing_address_1}</p>}
                    {customer.mailing_address_2 && <p className="font-medium">{customer.mailing_address_2}</p>}
                    {customer.mailing_address_3 && <p className="font-medium">{customer.mailing_address_3}</p>}
                  </div>
                </>
              )}
              {customer.shipping_fee_included !== undefined && (
                <div>
                  <p className="text-sm text-muted-foreground">郵寄費是否內扣</p>
                  <p className="font-medium">{customer.shipping_fee_included ? "是" : "否"}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {customer.notes && (
          <Card>
            <CardHeader>
              <CardTitle>備註</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{customer.notes}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>聯絡人</CardTitle>
              <Button
                size="sm"
                onClick={() => {
                  setEditingContact(undefined);
                  setIsContactFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                新增聯絡人
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {contacts && contacts.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>姓名</TableHead>
                    <TableHead>性別</TableHead>
                    <TableHead>部門</TableHead>
                    <TableHead>職稱</TableHead>
                    <TableHead>行動電話</TableHead>
                    <TableHead>郵箱</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell className="font-medium">{contact.name}</TableCell>
                      <TableCell>{contact.gender || "-"}</TableCell>
                      <TableCell>{contact.department || "-"}</TableCell>
                      <TableCell>{contact.position || "-"}</TableCell>
                      <TableCell>{contact.mobile || "-"}</TableCell>
                      <TableCell>{contact.email || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingContact(contact);
                              setIsContactFormOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingContactId(contact.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-center py-8 text-muted-foreground">暫無聯絡人資料</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isContactFormOpen} onOpenChange={setIsContactFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingContact ? "編輯聯絡人" : "新增聯絡人"}</DialogTitle>
          </DialogHeader>
          <ContactForm
            contact={editingContact}
            customerId={id!}
            onSubmit={handleContactSubmit}
            onCancel={() => {
              setIsContactFormOpen(false);
              setEditingContact(undefined);
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingContactId} onOpenChange={() => setDeletingContactId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              此操作無法復原。這將永久刪除該聯絡人資料。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingContactId && deleteContactMutation.mutate(deletingContactId)}
            >
              刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default CustomerDetail;
