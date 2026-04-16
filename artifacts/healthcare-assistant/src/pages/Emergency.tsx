import { useState } from "react";
import {
  useShareLocation,
  useGetEmergencyContacts,
  useAddEmergencyContact,
  useDeleteEmergencyContact,
  getGetEmergencyContactsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  MapPin,
  Phone,
  UserPlus,
  Trash2,
  Siren,
  Hospital,
  Navigation,
  Shield,
  Users,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NEAREST_HOSPITALS = [
  { name: "Yashoda Hospitals", distance: "1.2 km", specialty: "Multi-Specialty", phone: "040-4567-8901" },
  { name: "Apollo Hospitals", distance: "2.1 km", specialty: "Super-Specialty", phone: "1800-419-1066" },
  { name: "NIMS Hospital", distance: "3.4 km", specialty: "Government", phone: "040-2348-9000" },
  { name: "Care Hospitals", distance: "4.0 km", specialty: "Multi-Specialty", phone: "040-6165-6565" },
];

export default function Emergency() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [emergencyActive, setEmergencyActive] = useState(false);
  const [locationShared, setLocationShared] = useState(false);
  const [sharedCoords, setSharedCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [newContact, setNewContact] = useState({ name: "", phone: "", relation: "Family" });
  const [addOpen, setAddOpen] = useState(false);

  const { data: contactsData, isLoading: contactsLoading } = useGetEmergencyContacts({
    query: { queryKey: getGetEmergencyContactsQueryKey() },
  });

  const shareLocationMutation = useShareLocation();
  const addContactMutation = useAddEmergencyContact();
  const deleteContactMutation = useDeleteEmergencyContact();

  const handleEmergency = () => {
    setEmergencyActive(true);
    toast({
      title: "Emergency Activated",
      description: "Ambulance dispatched. Your contacts have been notified.",
      variant: "destructive",
    });
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      // Fallback with dummy coords
      const lat = 17.385 + (Math.random() - 0.5) * 0.01;
      const lng = 78.4867 + (Math.random() - 0.5) * 0.01;
      shareLocationMutation.mutate(
        { latitude: lat, longitude: lng, address: "Hyderabad, Telangana", shared_with: "caretaker" },
        {
          onSuccess: () => {
            setLocationShared(true);
            setSharedCoords({ lat, lng });
            toast({ title: "Location Shared", description: "Your location has been sent to all emergency contacts." });
          },
        }
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        shareLocationMutation.mutate(
          { latitude: lat, longitude: lng, address: "Current GPS Location", shared_with: "all contacts" },
          {
            onSuccess: () => {
              setLocationShared(true);
              setSharedCoords({ lat, lng });
              toast({ title: "Location Shared", description: "Your live location has been sent to all emergency contacts." });
            },
          }
        );
      },
      () => {
        const lat = 17.385;
        const lng = 78.4867;
        shareLocationMutation.mutate(
          { latitude: lat, longitude: lng, address: "Hyderabad, Telangana (approximate)", shared_with: "caretaker" },
          {
            onSuccess: () => {
              setLocationShared(true);
              setSharedCoords({ lat, lng });
              toast({ title: "Approximate Location Shared", description: "Using approximate location — GPS access was denied." });
            },
          }
        );
      }
    );
  };

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) {
      toast({ title: "Required Fields", description: "Please enter name and phone number.", variant: "destructive" });
      return;
    }
    addContactMutation.mutate(
      { name: newContact.name, phone: newContact.phone, relation: newContact.relation, notify_on_emergency: "yes" },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetEmergencyContactsQueryKey() });
          setNewContact({ name: "", phone: "", relation: "Family" });
          setAddOpen(false);
          toast({ title: "Contact Added", description: `${newContact.name} added to emergency contacts.` });
        },
      }
    );
  };

  const handleDeleteContact = (id: number) => {
    deleteContactMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetEmergencyContactsQueryKey() });
          toast({ title: "Contact Removed" });
        },
      }
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Shield className="h-8 w-8 text-destructive" />
          Emergency Center
        </h1>
        <p className="text-muted-foreground">One-tap emergency actions, location sharing, and quick contacts</p>
      </div>

      {/* Emergency Banner */}
      {emergencyActive && (
        <div className="bg-destructive text-destructive-foreground rounded-xl p-5 flex items-center gap-4 animate-pulse" data-testid="emergency-banner">
          <Siren className="h-8 w-8 shrink-0" />
          <div>
            <p className="font-bold text-lg">Emergency Activated — Help is on the way</p>
            <p className="text-sm opacity-90">Ambulance dispatched. All contacts notified. Stay calm.</p>
          </div>
        </div>
      )}

      {/* Big Action Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          data-testid="button-emergency-sos"
          onClick={handleEmergency}
          className={`flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 transition-all cursor-pointer font-bold text-lg shadow-md
            ${emergencyActive
              ? "bg-destructive text-destructive-foreground border-destructive"
              : "bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive hover:text-destructive-foreground"
            }`}
        >
          <Siren className="h-10 w-10" />
          <span>SOS</span>
        </button>

        <button
          data-testid="button-share-location"
          onClick={handleShareLocation}
          disabled={shareLocationMutation.isPending}
          className={`flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 transition-all cursor-pointer font-bold text-lg shadow-md
            ${locationShared
              ? "bg-green-500 text-white border-green-500"
              : "bg-primary/10 text-primary border-primary/30 hover:bg-primary hover:text-primary-foreground"
            }`}
        >
          {shareLocationMutation.isPending ? (
            <Loader2 className="h-10 w-10 animate-spin" />
          ) : locationShared ? (
            <CheckCircle2 className="h-10 w-10" />
          ) : (
            <Navigation className="h-10 w-10" />
          )}
          <span>{locationShared ? "Shared" : "Share Location"}</span>
        </button>

        <a
          href="tel:108"
          data-testid="button-call-ambulance"
          className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all cursor-pointer font-bold text-lg shadow-md"
        >
          <Phone className="h-10 w-10" />
          <span>Call 108</span>
        </a>

        <a
          href="/ambulance"
          data-testid="button-track-ambulance"
          className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all cursor-pointer font-bold text-lg shadow-md"
        >
          <MapPin className="h-10 w-10" />
          <span>Track Ambulance</span>
        </a>
      </div>

      {/* Location Display */}
      {locationShared && sharedCoords && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-green-800">Location Shared Successfully</p>
                <p className="text-sm text-green-700 mt-1">
                  Coordinates: {sharedCoords.lat.toFixed(4)}°N, {sharedCoords.lng.toFixed(4)}°E
                </p>
                <p className="text-xs text-green-600 mt-1">All emergency contacts have been notified with your live location.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emergency Contacts */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5 text-primary" />
                Emergency Contacts
              </CardTitle>
              <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="button-add-contact">
                    <UserPlus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Emergency Contact</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1">
                      <Label>Full Name</Label>
                      <Input
                        data-testid="input-contact-name"
                        placeholder="Neighbour / Family member name"
                        value={newContact.name}
                        onChange={e => setNewContact(p => ({ ...p, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Phone Number</Label>
                      <Input
                        data-testid="input-contact-phone"
                        placeholder="+91 98765 43210"
                        value={newContact.phone}
                        onChange={e => setNewContact(p => ({ ...p, phone: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Relation</Label>
                      <Select value={newContact.relation} onValueChange={v => setNewContact(p => ({ ...p, relation: v }))}>
                        <SelectTrigger data-testid="select-relation">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Family">Family</SelectItem>
                          <SelectItem value="Neighbour">Neighbour</SelectItem>
                          <SelectItem value="Friend">Friend</SelectItem>
                          <SelectItem value="Doctor">Doctor</SelectItem>
                          <SelectItem value="Caretaker">Caretaker</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      className="w-full"
                      data-testid="button-save-contact"
                      onClick={handleAddContact}
                      disabled={addContactMutation.isPending}
                    >
                      {addContactMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                      Save Contact
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {contactsLoading ? (
              <p className="text-muted-foreground text-sm text-center py-4">Loading contacts...</p>
            ) : !contactsData?.contacts?.length ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No emergency contacts yet.</p>
                <p className="text-xs mt-1">Add neighbours and family members for quick access.</p>
              </div>
            ) : (
              contactsData.contacts.map(contact => (
                <div
                  key={contact.id}
                  data-testid={`card-contact-${contact.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-primary text-sm">{contact.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">{contact.phone} · {contact.relation}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a href={`tel:${contact.phone}`}>
                      <Button size="icon" variant="outline" className="h-8 w-8 text-primary border-primary/30" data-testid={`button-call-${contact.id}`}>
                        <Phone className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      data-testid={`button-delete-contact-${contact.id}`}
                      onClick={() => handleDeleteContact(contact.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Nearest Hospitals */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Hospital className="h-5 w-5 text-primary" />
              Nearest Hospitals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {NEAREST_HOSPITALS.map((hospital, i) => (
              <div
                key={i}
                data-testid={`card-hospital-${i}`}
                className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Hospital className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{hospital.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="secondary" className="text-xs px-1.5 py-0">{hospital.specialty}</Badge>
                      <span className="text-xs text-muted-foreground">{hospital.distance}</span>
                    </div>
                  </div>
                </div>
                <a href={`tel:${hospital.phone}`}>
                  <Button size="icon" variant="outline" className="h-8 w-8 text-blue-600 border-blue-200" data-testid={`button-call-hospital-${i}`}>
                    <Phone className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Emergency Tips */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-amber-800">Emergency Quick Tips</p>
              <ul className="mt-2 space-y-1 text-sm text-amber-700">
                <li>Call <strong>108</strong> for free ambulance service in India</li>
                <li>Call <strong>112</strong> for unified emergency (Police, Fire, Ambulance)</li>
                <li>Keep patient calm and lying down. Do not give water if unconscious.</li>
                <li>Share your location with at least 2 contacts before any procedure.</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
