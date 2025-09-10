import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import heroImage from '@/assets/hero-image.jpg';
import { 
  Leaf, 
  MapPin, 
  Shield, 
  QrCode, 
  Users, 
  Factory, 
  Search,
  CheckCircle,
  Globe,
  Zap
} from 'lucide-react';

export const Homepage: React.FC = () => {
  const features = [
    {
      icon: <MapPin className="h-8 w-8 text-nature-primary" />,
      title: 'Precise Geo-Tagging',
      description: 'Real-time GPS tracking with interactive maps for every step of the supply chain',
      badge: 'Location Verified'
    },
    {
      icon: <Shield className="h-8 w-8 text-nature-primary" />,
      title: 'Blockchain Security',
      description: 'Immutable records powered by Hyperledger Fabric ensuring data integrity',
      badge: 'Tamper Proof'
    },
    {
      icon: <QrCode className="h-8 w-8 text-nature-primary" />,
      title: 'QR Code Tracking',
      description: 'Instant product verification with comprehensive provenance information',
      badge: 'Scan & Verify'
    },
    {
      icon: <CheckCircle className="h-8 w-8 text-nature-primary" />,
      title: 'Quality Assurance',
      description: 'Automated quality testing and certification at every processing stage',
      badge: 'Lab Certified'
    }
  ];

  const userTypes = [
    {
      icon: <Users className="h-6 w-6" />,
      title: 'Herb Collectors',
      description: 'Mobile DApp for recording collection events with GPS coordinates',
      link: '/collector',
      color: 'nature' as const
    },
    {
      icon: <Factory className="h-6 w-6" />,
      title: 'Processing Facilities',
      description: 'Web portal for tracking processing steps and quality tests',
      link: '/processor',
      color: 'earth' as const
    },
    {
      icon: <Search className="h-6 w-6" />,
      title: 'Consumers',
      description: 'Verify product authenticity and view complete provenance',
      link: '/consumer',
      color: 'forest' as const
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="relative py-20 px-6 text-white overflow-hidden min-h-screen flex items-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="relative container mx-auto max-w-6xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
              <Leaf className="h-16 w-16 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            HerbTrace
          </h1>
          
          <p className="text-xl md:text-2xl mb-4 text-white/90 max-w-3xl mx-auto">
            Blockchain-Powered Ayurvedic Herb Traceability
          </p>
          
          <p className="text-lg mb-8 text-white/80 max-w-2xl mx-auto">
            Complete supply chain transparency with real-time geo-tagging, 
            quality assurance, and immutable provenance records for authentic Ayurvedic products.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild className="text-lg px-8 py-6">
              <Link to="/collector">
                <MapPin className="h-5 w-5" />
                Start Collecting
              </Link>
            </Button>
            
            <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6 border-white/30 text-white hover:bg-white/10">
              <Link to="/consumer">
                <QrCode className="h-5 w-5" />
                Track Product
              </Link>
            </Button>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/5 rounded-full blur-xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-background">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Revolutionary Traceability Features
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Cutting-edge technology ensuring transparency and authenticity 
              in the Ayurvedic supply chain
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-none shadow-soft hover:shadow-nature transition-all duration-300 hover:scale-105 bg-gradient-earth">
                <CardHeader className="text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="p-3 bg-nature-primary/10 rounded-full">
                      {feature.icon}
                    </div>
                  </div>
                  <CardTitle className="text-xl text-foreground mb-2">
                    {feature.title}
                  </CardTitle>
                  <Badge variant="secondary" className="bg-nature-primary/20 text-nature-primary w-fit mx-auto">
                    {feature.badge}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center text-muted-foreground">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20 px-6 bg-gradient-earth">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Choose Your Portal
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Access specialized interfaces designed for different stakeholders 
              in the Ayurvedic supply chain
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {userTypes.map((userType, index) => (
              <Card key={index} className="border-none shadow-soft hover:shadow-nature transition-all duration-300 hover:scale-105 group">
                <CardHeader className="text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="p-4 bg-nature-primary/10 rounded-xl group-hover:bg-nature-primary/20 transition-colors">
                      {userType.icon}
                    </div>
                  </div>
                  <CardTitle className="text-xl text-foreground mb-2">
                    {userType.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-muted-foreground mb-6">
                    {userType.description}
                  </CardDescription>
                  <Button variant={userType.color} className="w-full" asChild>
                    <Link to={userType.link}>
                      Access Portal
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-6 bg-background">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Built on Modern Technology
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Leveraging cutting-edge blockchain and mapping technologies 
              for reliable traceability
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { name: 'Hyperledger Fabric', icon: <Shield className="h-8 w-8" /> },
              { name: 'Interactive Maps', icon: <Globe className="h-8 w-8" /> },
              { name: 'Real-time GPS', icon: <MapPin className="h-8 w-8" /> },
              { name: 'QR Generation', icon: <QrCode className="h-8 w-8" /> }
            ].map((tech, index) => (
              <div key={index} className="flex flex-col items-center space-y-3">
                <div className="p-3 bg-nature-primary/10 rounded-lg text-nature-primary">
                  {tech.icon}
                </div>
                <span className="font-medium text-foreground">{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-forest text-white">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your Supply Chain?
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Join the blockchain revolution in Ayurvedic herb traceability. 
            Ensure authenticity, build trust, and protect your customers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/collector">
                <Zap className="h-5 w-5" />
                Get Started Now
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-white/30 text-white hover:bg-white/10">
              <Link to="/consumer">
                <Search className="h-5 w-5" />
                Try Demo Tracking
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};