import { useState } from "react";
import {
  useGetDonors,
  useGetBloodRequests,
  useCreateBloodRequest,
  getGetDonorsQueryKey,
  getGetBloodRequestsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Droplets,
  Users,
  Phone,
  MapPin,
  Clock,
  Search,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const BLOOD_GROUP_COLORS: Record<string, string> = {
  "A+": "bg-red-100 text-red-700 border-red-200",
  "A-": "bg-rose-100 text-rose-700 border-rose-200",
  "B+": "bg-orange-100 text-orange-700 border-orange-200",
  "B-": "bg-amber-100 text-amber-700 border-amber-200",
  "AB+": "bg-purple-100 text-purple-700 border-purple-200",
  "AB-": "bg-violet-100 text-violet-700 border-violet-200",
  "O+": "bg-green-100 text-green-700 border-green-200",
  "O-": "bg-teal-100 text-teal-700 border-teal-200",
};

export default function BloodDonation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [filterBloodGroup, setFilterBloodGroup] = useState<string>("all");
  const [form, setForm] = useState({
    blood_group: "",
    patient_name: "",
    hospital: "",
    location: "",
    contact: "",
    urgency: "normal",
  });
  const [submitted, setSubmitted] = useState(false);

  const donorParams = filterBloodGroup && filterBloodGroup !== "all" ? { blood_group: filterBloodGroup } : undefined;
  const { data: donorsData, isLoading: donorsLoading } = useGetDonors(donorParams, {
    query: { queryKey: getGetDonorsQueryKey(donorParams) },
  });

  const { data: requestsData, isLoading: requestsLoading } = useGetBloodRequests({
    query: { queryKey: getGetBloodRequestsQueryKey() },
  });

  const createRequestMutation = useCreateBloodRequest();

  const handleSubmit = () => {
    if (!form.blood_group || !form.patient_name || !form.hospital || !form.location || !form.contact) {
      toast({ title: "All fields required", description: "Please fill in every field.", variant: "destructive" });
      return;
    }
    createRequestMutation.mutate(form, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBloodRequestsQueryKey() });
        setSubmitted(true);
        setForm({ blood_group: "", patient_name: "", hospital: "", location: "", contact: "", urgency: "normal" });
        toast({ title: "Request Submitted", description: "Your blood request has been posted. Matching donors will be notified." });
      },
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Droplets className="h-8 w-8 text-red-500" />
          Blood Donation
        </h1>
        <p className="text-muted-foreground">Find donors or post a blood request — every drop saves a life</p>
      </div>

      {/* Blood group legend */}
      <div className="flex flex-wrap gap-2">
        {BLOOD_GROUPS.map(bg => (
          <span key={bg} className={`text-xs font-bold px-2.5 py-1 rounded-full border ${BLOOD_GROUP_COLORS[bg]}`}>
            {bg}
          </span>
        ))}
      </div>

      <Tabs defaultValue="donors">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="donors" data-testid="tab-donors">Available Donors</TabsTrigger>
          <TabsTrigger value="request" data-testid="tab-request">Post Request</TabsTrigger>
          <TabsTrigger value="requests" data-testid="tab-requests">Active Requests</TabsTrigger>
        </TabsList>

        {/* Donors Tab */}
        <TabsContent value="donors" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Select value={filterBloodGroup} onValueChange={setFilterBloodGroup}>
                <SelectTrigger className="w-48" data-testid="select-filter-blood-group">
                  <SelectValue placeholder="Filter by blood group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Blood Groups</SelectItem>
                  {BLOOD_GROUPS.map(bg => (
                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Badge variant="outline" className="text-sm">
              {donorsData?.total ?? 0} donors found
            </Badge>
          </div>

          {donorsLoading ? (
            <div className="text-center py-10 text-muted-foreground">
              <Loader2 className="h-8 w-8 mx-auto animate-spin mb-2" />
              <p>Finding donors...</p>
            </div>
          ) : !donorsData?.donors?.length ? (
            <div className="text-center py-10 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>No donors found for {filterBloodGroup} blood group</p>
              <p className="text-sm mt-1">Try a different blood group or post a request</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {donorsData.donors.map(donor => (
                <Card
                  key={donor.id}
                  data-testid={`card-donor-${donor.id}`}
                  className={`transition-all ${!donor.available ? "opacity-60" : "hover:shadow-md"}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center border-2 border-red-200">
                          <span className="font-black text-red-600 text-sm">{donor.blood_group}</span>
                        </div>
                        <div>
                          <p className="font-semibold">{donor.name}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{donor.location}</span>
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-muted-foreground">{donor.distance_km} km away</span>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">Last donated {donor.last_donated}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Badge
                        className={`text-xs ${donor.available ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-500 border-gray-200"} border`}
                      >
                        {donor.available ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                    {donor.available && (
                      <div className="mt-3 pt-3 border-t">
                        <a href={`tel:${donor.phone}`}>
                          <Button size="sm" className="w-full gap-2" data-testid={`button-contact-donor-${donor.id}`}>
                            <Phone className="h-3.5 w-3.5" />
                            Contact Donor
                          </Button>
                        </a>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Post Request Tab */}
        <TabsContent value="request">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                Post a Blood Request
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {submitted && (
                <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <p className="text-green-800 text-sm font-medium">Request submitted! Matching donors have been notified.</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Blood Group Required</Label>
                  <Select value={form.blood_group} onValueChange={v => setForm(p => ({ ...p, blood_group: v }))}>
                    <SelectTrigger data-testid="select-blood-group">
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map(bg => (
                        <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label>Urgency Level</Label>
                  <Select value={form.urgency} onValueChange={v => setForm(p => ({ ...p, urgency: v }))}>
                    <SelectTrigger data-testid="select-urgency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="urgent">Urgent (within 24 hours)</SelectItem>
                      <SelectItem value="critical">Critical (immediate)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label>Patient Name</Label>
                  <Input
                    data-testid="input-patient-name"
                    placeholder="Patient's full name"
                    value={form.patient_name}
                    onChange={e => setForm(p => ({ ...p, patient_name: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <Label>Contact Number</Label>
                  <Input
                    data-testid="input-contact-number"
                    placeholder="+91 98765 43210"
                    value={form.contact}
                    onChange={e => setForm(p => ({ ...p, contact: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <Label>Hospital Name</Label>
                  <Input
                    data-testid="input-hospital"
                    placeholder="Apollo Hospitals, Hyderabad"
                    value={form.hospital}
                    onChange={e => setForm(p => ({ ...p, hospital: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <Label>Location / City</Label>
                  <Input
                    data-testid="input-location"
                    placeholder="Hyderabad, Telangana"
                    value={form.location}
                    onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                  />
                </div>
              </div>

              <Button
                className="w-full mt-2"
                data-testid="button-submit-blood-request"
                onClick={handleSubmit}
                disabled={createRequestMutation.isPending}
              >
                {createRequestMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Droplets className="h-4 w-4 mr-2" />}
                Submit Blood Request
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Active Requests Tab */}
        <TabsContent value="requests" className="space-y-4">
          {requestsLoading ? (
            <div className="text-center py-10 text-muted-foreground">
              <Loader2 className="h-8 w-8 mx-auto animate-spin mb-2" />
            </div>
          ) : !requestsData?.requests?.length ? (
            <div className="text-center py-10 text-muted-foreground">
              <Droplets className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>No active blood requests yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requestsData.requests.map(req => (
                <Card key={req.id} data-testid={`card-blood-request-${req.id}`} className="hover:shadow-md transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-12 w-12 rounded-full flex items-center justify-center border-2 font-black text-sm ${BLOOD_GROUP_COLORS[req.blood_group] ?? "bg-red-100 text-red-600 border-red-200"}`}>
                          {req.blood_group}
                        </div>
                        <div>
                          <p className="font-semibold">{req.patient_name}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{req.hospital} — {req.location}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge
                              className={`text-xs border ${req.urgency === "critical" ? "bg-red-100 text-red-700 border-red-200" : req.urgency === "urgent" ? "bg-orange-100 text-orange-700 border-orange-200" : "bg-gray-100 text-gray-600 border-gray-200"}`}
                            >
                              {req.urgency}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{new Date(req.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <a href={`tel:${req.contact}`}>
                        <Button size="sm" variant="outline" className="shrink-0 gap-1 text-primary border-primary/30" data-testid={`button-contact-requester-${req.id}`}>
                          <Phone className="h-3.5 w-3.5" />
                          Contact
                        </Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
