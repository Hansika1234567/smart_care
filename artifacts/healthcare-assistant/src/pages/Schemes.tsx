import { useState } from "react";
import { useGetSchemes, getGetSchemesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Building2, Search, ExternalLink, Filter, Loader2, CheckCircle2 } from "lucide-react";
import { GetSchemesIncome } from "@workspace/api-zod";

export default function Schemes() {
  const [age, setAge] = useState<string>("");
  const [income, setIncome] = useState<GetSchemesIncome | "all">("all");
  
  const queryParams = {
    ...(age ? { age: Number(age) } : {}),
    ...(income !== "all" ? { income: income as GetSchemesIncome } : {})
  };

  const { data, isLoading } = useGetSchemes(
    Object.keys(queryParams).length > 0 ? queryParams : undefined,
    {
      query: { 
        queryKey: getGetSchemesQueryKey(Object.keys(queryParams).length > 0 ? queryParams : undefined) 
      }
    }
  );

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Government Schemes</h1>
          <p className="text-muted-foreground">Find healthcare programs you're eligible for</p>
        </div>
      </div>

      <Card className="border-primary/20 shadow-sm bg-primary/5">
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
            <div className="space-y-2 w-full md:w-48 shrink-0">
              <Label htmlFor="age" className="text-primary font-medium flex items-center gap-2">
                <Filter className="h-4 w-4" /> Your Age
              </Label>
              <Input 
                id="age" 
                type="number" 
                placeholder="e.g. 65" 
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="bg-background"
                data-testid="input-filter-age"
              />
            </div>
            
            <div className="space-y-2 w-full md:w-64 shrink-0">
              <Label htmlFor="income" className="text-primary font-medium">Income Bracket</Label>
              <Select value={income} onValueChange={(val: any) => setIncome(val)}>
                <SelectTrigger id="income" className="bg-background" data-testid="select-filter-income">
                  <SelectValue placeholder="Select income" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Income Levels</SelectItem>
                  <SelectItem value="below_1l">Below ₹1 Lakh</SelectItem>
                  <SelectItem value="1l_5l">₹1 Lakh - ₹5 Lakh</SelectItem>
                  <SelectItem value="above_5l">Above ₹5 Lakh</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data?.schemes?.map((scheme) => (
            <Card key={scheme.id} className="flex flex-col hover:border-primary/50 transition-colors">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                    {scheme.category}
                  </Badge>
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <CardTitle className="text-xl leading-tight">{scheme.name}</CardTitle>
                <CardDescription className="line-clamp-2 mt-2">{scheme.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-1 text-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Eligibility
                  </h4>
                  <p className="text-sm text-muted-foreground">{scheme.eligibility}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-1 text-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> Key Benefits
                  </h4>
                  <p className="text-sm text-muted-foreground">{scheme.benefits}</p>
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t">
                <Button className="w-full gap-2" variant="outline" asChild>
                  <a href={scheme.apply_link} target="_blank" rel="noopener noreferrer">
                    Apply Now <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))}
          {data?.schemes?.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg">No schemes found matching your criteria.</p>
              <Button variant="link" onClick={() => {setAge(""); setIncome("all");}}>Clear filters</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}