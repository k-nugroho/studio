
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, User, Shield, Database, LogOut } from "lucide-react";
import Link from "next/link";
import { LogoutConfirmationDialog } from "@/components/auth/login-prompt-dialog";
import { ThemeToggle } from "@/components/theme-toggle";

const settingsItems = [
    {
        title: "Profile",
        description: "Manage your public profile information.",
        icon: User,
        href: "/profile/edit"
    },
    {
        title: "Account",
        description: "Manage email, password, and account settings.",
        icon: User,
        href: "/settings/account"
    },
    {
        title: "Privacy & Data",
        description: "Control your privacy and manage your data.",
        icon: Shield,
        href: "/settings/privacy"
    },
];

export default function SettingsPage() {
    return (
        <div className="space-y-8">
            <div className="md:hidden">
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and app preferences.
                </p>
            </div>

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Account Settings</CardTitle>
                    <CardDescription>
                        Control various aspects of your account and experience.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    {settingsItems.map((item) => (
                        <Link href={item.href} key={item.title}>
                            <div className="flex items-center p-4 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                                <item.icon className="w-6 h-6 mr-4 text-primary" />
                                <div className="flex-grow">
                                    <p className="font-semibold">{item.title}</p>
                                    <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </div>
                        </Link>
                    ))}
                     <div className="flex items-center justify-between p-4 rounded-lg">
                        <div className="flex items-center gap-4">
                            <div className="flex-grow">
                                <p className="font-semibold">Theme</p>
                                <p className="text-sm text-muted-foreground">Choose between light and dark mode.</p>
                            </div>
                        </div>
                        <ThemeToggle />
                    </div>
                </CardContent>
                 <CardContent>
                    <LogoutConfirmationDialog>
                         <Button variant="outline" className="w-full">
                            <LogOut className="w-4 h-4 mr-2" />
                            Log Out
                        </Button>
                    </LogoutConfirmationDialog>
                </CardContent>
            </Card>
        </div>
    );
}
