import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { FileUpload } from '@/components/task/FileUpload';
import { useCreateNameCard } from '@/hooks/useTasks';
import { Loader2, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

export default function NameCardRequestPage() {
  const navigate = useNavigate();
  const createNameCard = useCreateNameCard();
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [designNotes, setDesignNotes] = useState('');
  const [logoFiles, setLogoFiles] = useState<File[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    createNameCard.mutate(
      { fullName, position, company, phone, email, address, designNotes, logo: logoFiles[0] },
      {
        onSuccess: () => {
          toast.success('Name card request submitted! Status: Pending Review');
          navigate('/tasks');
        },
        onError: () => {
          toast.error('Failed to submit request');
        },
      }
    );
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <CreditCard className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Request Name Card</h1>
        </div>
        <p className="text-sm text-muted-foreground">Submit a name card creation request for review</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Smith" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="position">Position / Title *</Label>
            <Input id="position" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Senior Developer" required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="company">Company *</Label>
            <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="TechCorp" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555-0123" required />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="ncEmail">Email *</Label>
          <Input id="ncEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@company.com" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Address *</Label>
          <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Business Ave, City" required />
        </div>

        <div className="space-y-2">
          <Label>Logo Upload</Label>
          <FileUpload files={logoFiles} onChange={setLogoFiles} multiple={false} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="designNotes">Design Notes</Label>
          <Textarea
            id="designNotes"
            value={designNotes}
            onChange={(e) => setDesignNotes(e.target.value)}
            placeholder="Preferred colors, layout, style preferences..."
            className="min-h-[80px]"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={createNameCard.isPending}>
            {createNameCard.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Submit Request
          </Button>
        </div>
      </form>
    </div>
  );
}
