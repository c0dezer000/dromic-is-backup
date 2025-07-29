import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default async function Home() {
  const session = await auth()

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
            DROMIC-IS
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
            Disaster Risk Reduction and Management Information System
          </p>
          <p className="text-lg text-gray-500 max-w-3xl mx-auto">
            A comprehensive platform for managing disaster response, evacuation centers, 
            and emergency operations across the Philippines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Real-time Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Track evacuation centers, displaced families, and resource allocation in real-time.
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Multi-level Access</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Role-based access for National, Regional, Provincial, and LGU levels.
              </CardDescription>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Comprehensive Reporting</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Generate detailed reports and analytics for informed decision-making.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
          <Button asChild size="lg">
            <Link href="/login">
              Sign In
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/register">
              Create Account
            </Link>
          </Button>
        </div>

        <div className="mt-16 text-sm text-gray-500">
          <p>
            Built for the Department of Science and Technology - 
            Office of Civil Defense (DOST-OCD)
          </p>
        </div>
      </div>
    </div>
  )
}
