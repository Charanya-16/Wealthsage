import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  TrendingUp,
  Shield,
  Target,
  Users,
  Award,
  ChevronDown,
  Sparkles,
  DollarSign,
  PieChart
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import CountUp from '../components/CountUp';

const LandingPage = () => {
  const featuresRef = useRef(null);
  const aboutRef = useRef(null);
  const isInView = useInView(featuresRef, { once: true });
  const isAboutInView = useInView(aboutRef, { once: true });

  const features = [
    {
      icon: TrendingUp,
      title: "Smart Budgeting",
      description: "AI-powered budget recommendations tailored to your lifestyle and goals.",
      color: "primary"
    },
    {
      icon: TrendingUp,
      title: "Real-time Insights",
      description: "Track your spending patterns and get instant financial insights.",
      color: "secondary"
    },
    {
      icon: Target,
      title: "Goal Tracking",
      description: "Set and achieve your financial goals with our intelligent tracking system.",
      color: "primary"
    },
    {
      icon: Award,
      title: "Rewards System",
      description: "Earn points and unlock rewards for maintaining healthy financial habits.",
      color: "secondary"
    },
    {
      icon: Shield,
      title: "Bank-level Security",
      description: "Your financial data is protected with enterprise-grade security.",
      color: "primary"
    },
    {
      icon: Users,
      title: "Community Support",
      description: "Connect with like-minded individuals on their financial journey.",
      color: "secondary"
    }
  ];

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Navigation */}
      <nav className="relative z-50 bg-background-secondary/90 backdrop-blur-md border-b border-primary-100 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-18">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 wealth-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <ThemedText variant="h4" className="font-secondary font-bold text-primary-600">
                WealthSage
              </ThemedText>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                to="/auth/login"
                className="text-text-secondary hover:text-primary-600 font-medium transition-colors duration-200 px-4 py-2 rounded-lg hover:bg-primary-50"
              >
                Sign In
              </Link>
              <ThemedButton
                as={Link}
                to="/auth/signup"
                variant="primary"
                size="md"
                className="shadow-lg"
              >
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </ThemedButton>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Elegant Background Pattern */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-100/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-12"
            >
              <ThemedText variant="h1" className="text-5xl md:text-7xl font-bold mb-8 text-balance">
                <span className="bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-700 bg-clip-text text-transparent">
                  Take Control
                </span>
                <br />
                <span className="text-text-primary">of Your Finances</span>
              </ThemedText>
              <ThemedText variant="lead" className="text-xl md:text-2xl text-text-secondary max-w-4xl mx-auto leading-relaxed mb-8">
                Join thousands of students, professionals, and families who are building
                their financial future with WealthSage's intelligent platform.
              </ThemedText>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-20"
            >
              <ThemedButton
                as={Link}
                to="/auth/signup"
                variant="primary"
                size="lg"
                className="group px-10 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl"
              >
                <span>Start Your Journey</span>
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </ThemedButton>
              <ThemedButton
                onClick={scrollToFeatures}
                variant="ghost"
                size="lg"
                className="text-lg font-semibold"
              >
                <span>Learn More</span>
                <ChevronDown className="w-5 h-5 ml-2" />
              </ThemedButton>
            </motion.div>

            {/* Hero Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
            >
              <ThemedCard variant="subtle" className="p-8 text-center backdrop-blur-sm">
                <ThemedText variant="h2" className="text-4xl font-bold text-primary-600 mb-3">
                  <CountUp end={50} suffix="K+" duration={1200} />
                </ThemedText>
                <ThemedText variant="body" className="text-text-secondary font-medium">Active Users</ThemedText>
              </ThemedCard>
              <ThemedCard variant="subtle" className="p-8 text-center backdrop-blur-sm">
                <ThemedText variant="h2" className="text-4xl font-bold text-secondary-600 mb-3">
                  $<CountUp end={2.4} decimals={1} suffix="M" duration={1400} />
                </ThemedText>
                <ThemedText variant="body" className="text-text-secondary font-medium">Money Saved</ThemedText>
              </ThemedCard>
              <ThemedCard variant="subtle" className="p-8 text-center backdrop-blur-sm">
                <ThemedText variant="h2" className="text-4xl font-bold text-primary-600 mb-3">
                  <CountUp end={98} suffix="%" duration={1000} />
                </ThemedText>
                <ThemedText variant="body" className="text-text-secondary font-medium">Satisfaction Rate</ThemedText>
              </ThemedCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="py-24 bg-background-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <ThemedText variant="h2" className="text-4xl md:text-5xl font-bold mb-8 text-balance">
              Powerful Features for
              <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent"> Everyone</span>
            </ThemedText>
            <ThemedText variant="lead" className="text-xl text-text-secondary max-w-4xl mx-auto leading-relaxed">
              Whether you're a student, professional, homemaker, or planning for retirement,
              WealthSage adapts to your unique financial needs with intelligent insights.
            </ThemedText>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              const colorClass = feature.color === 'primary' ? 'text-primary-600' : 'text-secondary-600';
              const bgClass = feature.color === 'primary' ? 'bg-primary-100' : 'bg-secondary-100';

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  className="group"
                >
                  <ThemedCard
                    variant="elevated"
                    className="p-8 h-full hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 wealth-animate-scale-in"
                  >
                    <div className={`w-16 h-16 ${bgClass} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className={`w-8 h-8 ${colorClass}`} />
                    </div>
                    <ThemedText variant="h5" className="text-xl font-bold mb-4">{feature.title}</ThemedText>
                    <ThemedText variant="body" className="text-text-secondary leading-relaxed">{feature.description}</ThemedText>
                  </ThemedCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section ref={aboutRef} className="py-20 bg-background-tertiary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isAboutInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.8 }}
            >
              <ThemedText variant="h2" className="text-4xl md:text-5xl font-bold mb-6">
                Our Mission
              </ThemedText>
              <ThemedText variant="lead" className="text-xl text-text-secondary mb-8 leading-relaxed">
                At WealthSage, we believe financial wellness should be accessible to everyone.
                Our platform combines cutting-edge technology with personalized insights to
                help you make smarter financial decisions.
              </ThemedText>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-secondary-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                  <ThemedText variant="body" className="text-text-primary">Personalized financial guidance</ThemedText>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-secondary-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                  <ThemedText variant="body" className="text-text-primary">Advanced security and privacy</ThemedText>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-secondary-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                  <ThemedText variant="body" className="text-text-primary">24/7 customer support</ThemedText>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={isAboutInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <ThemedCard variant="elevated" className="wealth-gradient-primary rounded-3xl p-8 text-white">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-90" />
                    <div className="text-2xl font-bold">Smart</div>
                    <div className="text-white/70">Budgeting</div>
                  </div>
                  <div className="text-center">
                    <PieChart className="w-12 h-12 mx-auto mb-4 opacity-90" />
                    <div className="text-2xl font-bold">Real-time</div>
                    <div className="text-white/70">Analytics</div>
                  </div>
                  <div className="text-center">
                    <Target className="w-12 h-12 mx-auto mb-4 opacity-90" />
                    <div className="text-2xl font-bold">Goal</div>
                    <div className="text-white/70">Tracking</div>
                  </div>
                  <div className="text-center">
                    <Award className="w-12 h-12 mx-auto mb-4 opacity-90" />
                    <div className="text-2xl font-bold">Rewards</div>
                    <div className="text-white/70">System</div>
                  </div>
                </div>
              </ThemedCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 wealth-gradient-secondary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <ThemedText variant="h2" className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Transform Your Finances?
            </ThemedText>
            <ThemedText variant="lead" className="text-xl text-white/80 mb-8">
              Join thousands of users who have already started their journey to financial freedom.
            </ThemedText>
            <ThemedButton
              as={Link}
              to="/auth/signup"
              variant="outline"
              size="lg"
              className="bg-white text-secondary-600 border-white hover:bg-white/90 px-8 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl"
            >
              <span>Get Started Today</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </ThemedButton>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-text-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 wealth-gradient-primary rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">WealthSage</span>
              </div>
              <p className="text-white/70 mb-6 max-w-md">
                Empowering individuals and families to achieve financial wellness through
                intelligent insights and personalized guidance.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-white/60">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-white/60">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/20 mt-12 pt-8 text-center text-white/60">
            <p>&copy; 2024 WealthSage. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
